begin;

alter table public.profiles
  add column first_name text,
  add column last_name text,
  add column country_code text,
  add column phone_number text,
  add constraint profiles_first_name_valid check (
    first_name is null or (
      pg_catalog.char_length(pg_catalog.btrim(first_name)) between 1 and 80
    )
  ),
  add constraint profiles_last_name_valid check (
    last_name is null or (
      pg_catalog.char_length(pg_catalog.btrim(last_name)) between 1 and 80
    )
  ),
  add constraint profiles_country_code_valid check (
    country_code is null or country_code ~ '^[A-Z]{2}$'
  ),
  add constraint profiles_phone_number_e164 check (
    phone_number is null or phone_number ~ '^\+[1-9][0-9]{1,14}$'
  );

create table public.policy_acceptances (
  user_id uuid not null references auth.users (id) on delete cascade,
  terms_version text not null check (terms_version = 'kulfoo-terms-draft-1'),
  privacy_version text not null check (privacy_version = 'kulfoo-privacy-draft-1'),
  accepted_at timestamptz not null default pg_catalog.now(),
  primary key (user_id, terms_version, privacy_version)
);

alter table public.policy_acceptances enable row level security;

create policy "Users can view their own policy acceptances"
on public.policy_acceptances
for select
to authenticated
using ((select auth.uid()) = user_id);

revoke all on public.policy_acceptances from public, anon, authenticated;
grant select on public.policy_acceptances to authenticated;

create function public.sync_auth_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  signup_first_name text := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'first_name'), '');
  signup_last_name text := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'last_name'), '');
  signup_country_code text := nullif(new.raw_user_meta_data ->> 'country_code', '');
  signup_phone_number text := nullif(new.raw_user_meta_data ->> 'phone_number', '');
  signup_display_name text;
begin
  signup_display_name := nullif(pg_catalog.left(pg_catalog.concat_ws(' ', signup_first_name, signup_last_name), 80), '');

  insert into public.profiles (
    id,
    first_name,
    last_name,
    country_code,
    phone_number,
    display_name
  )
  values (
    new.id,
    signup_first_name,
    signup_last_name,
    signup_country_code,
    signup_phone_number,
    signup_display_name
  )
  on conflict (id) do update
  set first_name = coalesce(excluded.first_name, public.profiles.first_name),
      last_name = coalesce(excluded.last_name, public.profiles.last_name),
      country_code = coalesce(excluded.country_code, public.profiles.country_code),
      phone_number = coalesce(excluded.phone_number, public.profiles.phone_number),
      display_name = coalesce(excluded.display_name, public.profiles.display_name);

  return new;
end;
$$;

create function public.record_signup_policy_acceptance()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  accepted_terms_version text := new.raw_user_meta_data ->> 'terms_version';
  accepted_privacy_version text := new.raw_user_meta_data ->> 'privacy_version';
begin
  if new.raw_app_meta_data ->> 'provider' = 'email' then
    if new.raw_user_meta_data ->> 'terms_accepted' is distinct from 'true'
      or accepted_terms_version is distinct from 'kulfoo-terms-draft-1'
      or accepted_privacy_version is distinct from 'kulfoo-privacy-draft-1' then
      raise exception 'Current policy acceptance is required to create an account.';
    end if;

    insert into public.policy_acceptances (user_id, terms_version, privacy_version)
    values (new.id, accepted_terms_version, accepted_privacy_version)
    on conflict (user_id, terms_version, privacy_version) do nothing;
  end if;

  return new;
end;
$$;

revoke execute on function public.sync_auth_user_profile() from public, anon, authenticated;
revoke execute on function public.record_signup_policy_acceptance() from public, anon, authenticated;

create trigger auth_user_sync_profile
after insert on auth.users
for each row execute function public.sync_auth_user_profile();

create trigger auth_user_record_policy_acceptance
after insert on auth.users
for each row execute function public.record_signup_policy_acceptance();

commit;
