begin;

alter table public.user_preferences
  drop constraint user_preferences_onboarding_step_check;

alter table public.user_preferences
  add constraint user_preferences_onboarding_step_check
  check (onboarding_step in (
    'purpose',
    'food_preferences',
    'cooking_habits',
    'nutrition',
    'completion',
    'complete'
  ));

commit;
