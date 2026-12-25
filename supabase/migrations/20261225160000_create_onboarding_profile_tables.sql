begin;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) <= 80),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create table public.user_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  goals text[] not null default '{}',
  cuisines text[] not null default '{}',
  disliked_ingredients text[] not null default '{}',
  dietary_preferences text[] not null default '{}',
  cooking_time_minutes smallint check (
    cooking_time_minutes is null or cooking_time_minutes between 1 and 480
  ),
  onboarding_status text not null default 'in_progress'
    check (onboarding_status in ('in_progress', 'completed')),
  onboarding_step text not null default 'purpose'
    check (onboarding_step in ('purpose', 'food_preferences', 'cooking_habits', 'nutrition', 'complete')),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  constraint user_preferences_goals_valid check (
    goals <@ array['recipes', 'nutrition', 'meal_planning', 'groceries_budget', 'kitchen_inventory', 'healthy_habits']::text[]
  ),
  constraint user_preferences_goals_count check (pg_catalog.cardinality(goals) <= 6),
  constraint user_preferences_onboarding_status_step_consistent check (
    (onboarding_status = 'completed' and onboarding_step = 'complete')
    or (onboarding_status = 'in_progress' and onboarding_step <> 'complete')
  )
);

create table public.nutrition_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  nutrition_goal text check (
    nutrition_goal is null or (
      pg_catalog.char_length(pg_catalog.btrim(nutrition_goal)) between 1 and 80
      and nutrition_goal in ('balanced_eating', 'weight_management', 'sports_performance', 'understand_nutrition')
    )
  ),
  age smallint check (age is null or age between 1 and 120),
  height_cm numeric(5, 1) check (height_cm is null or height_cm between 80 and 260),
  current_weight_kg numeric(6, 1) check (current_weight_kg is null or current_weight_kg between 20 and 400),
  activity_level text check (
    activity_level is null or activity_level in ('low', 'light', 'moderate', 'high', 'very_high')
  ),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger user_preferences_set_updated_at
before update on public.user_preferences
for each row execute function public.set_updated_at();

create trigger nutrition_profiles_set_updated_at
before update on public.nutrition_profiles
for each row execute function public.set_updated_at();

create function public.create_user_onboarding_records()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.create_user_onboarding_records() from public, anon, authenticated;


create trigger auth_user_create_onboarding_records
after insert on auth.users
for each row execute function public.create_user_onboarding_records();

insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

insert into public.user_preferences (user_id)
select id from auth.users
on conflict (user_id) do nothing;

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.nutrition_profiles enable row level security;

create policy "Users can view their own profile"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy "Users can insert their own profile"
on public.profiles
for insert
to authenticated
with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Users can view their own preferences"
on public.user_preferences
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can insert their own preferences"
on public.user_preferences
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own preferences"
on public.user_preferences
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their own nutrition profile"
on public.nutrition_profiles
for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

revoke delete on public.profiles from public, anon, authenticated;
revoke delete on public.user_preferences from public, anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.user_preferences to authenticated;
grant select, insert, update, delete on public.nutrition_profiles to authenticated;
revoke all on public.profiles from anon;
revoke all on public.user_preferences from anon;
revoke all on public.nutrition_profiles from anon;

commit;
