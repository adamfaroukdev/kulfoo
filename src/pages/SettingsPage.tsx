import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { CountryPhoneFields } from '@/components/auth/CountryPhoneFields';
import { normalizePhoneNumber } from '@/auth/accountDetails';
import { useAuth } from '@/auth/useAuth';
import { ChoiceCheckboxes } from '@/onboarding/ChoiceCheckboxes';
import { useOnboarding } from '@/onboarding/useOnboarding';
import { activityLevelOptions, cuisineOptions, dietaryOptions, nutritionGoalOptions } from '@/onboarding/options';
import { isNutritionGoalRelevant, onboardingGoals, type ActivityLevel, type NutritionGoal, type NutritionProfile, type OnboardingGoal } from '@/types/onboarding';

function splitList(value: string) {
  return [...new Set(value.split(',').map((item) => item.trim()).filter(Boolean))];
}

function optionalNumber(value: string) {
  return value.trim() ? Number(value) : null;
}

export function SettingsPage() {
  const { data, loading, saving, error, refresh, saveProgress } = useOnboarding();
  const { user } = useAuth();
  const [firstName, setFirstName] = useState(data.firstName);
  const [lastName, setLastName] = useState(data.lastName);
  const [countryCode, setCountryCode] = useState(data.countryCode);
  const [callingCountryCode, setCallingCountryCode] = useState(data.countryCode);
  const [phoneNumber, setPhoneNumber] = useState(data.phoneNumber);
  const [countryQueryInvalid, setCountryQueryInvalid] = useState(false);
  const [goals, setGoals] = useState<OnboardingGoal[]>(data.goals);
  const [cuisines, setCuisines] = useState(data.cuisines);
  const [dietaryPreferences, setDietaryPreferences] = useState(data.dietaryPreferences);
  const [dislikedIngredients, setDislikedIngredients] = useState(data.dislikedIngredients.join(', '));
  const [cookingTime, setCookingTime] = useState(data.cookingTimeMinutes?.toString() ?? '');
  const [nutritionGoal, setNutritionGoal] = useState<NutritionGoal | ''>(data.nutritionProfile?.nutrition_goal ?? '');
  const [age, setAge] = useState(data.nutritionProfile?.age?.toString() ?? '');
  const [height, setHeight] = useState(data.nutritionProfile?.height_cm?.toString() ?? '');
  const [weight, setWeight] = useState(data.nutritionProfile?.current_weight_kg?.toString() ?? '');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel | ''>(data.nutritionProfile?.activity_level ?? '');
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setFirstName(data.firstName);
    setLastName(data.lastName);
    setCountryCode(data.countryCode);
    setCallingCountryCode(data.countryCode);
    setPhoneNumber(data.phoneNumber);
    setGoals(data.goals);
    setCuisines(data.cuisines);
    setDietaryPreferences(data.dietaryPreferences);
    setDislikedIngredients(data.dislikedIngredients.join(', '));
    setCookingTime(data.cookingTimeMinutes?.toString() ?? '');
    setNutritionGoal(data.nutritionProfile?.nutrition_goal ?? '');
    setAge(data.nutritionProfile?.age?.toString() ?? '');
    setHeight(data.nutritionProfile?.height_cm?.toString() ?? '');
    setWeight(data.nutritionProfile?.current_weight_kg?.toString() ?? '');
    setActivityLevel(data.nutritionProfile?.activity_level ?? '');
  }, [data]);

  if (loading) {
    return <p role="status" className="p-8 text-sm text-charcoal-500">Loading your settings…</p>;
  }

  const showNutrition = isNutritionGoalRelevant(goals) || data.nutritionProfile !== null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setSaved(false);

    const ageValue = optionalNumber(age);
    const heightValue = optionalNumber(height);
    const weightValue = optionalNumber(weight);
    if (!firstName.trim() || !lastName.trim()) {
      setFormError('Enter your first and last name.');
      return;
    }
    if (firstName.trim().length > 80 || lastName.trim().length > 80) {
      setFormError('Names must be 80 characters or fewer.');
      return;
    }
    if (countryQueryInvalid) {
      setFormError('Choose a country from the suggestions or clear the country field.');
      return;
    }
    const normalizedPhone = normalizePhoneNumber(phoneNumber, callingCountryCode);
    if (normalizedPhone.error) {
      setFormError(normalizedPhone.error);
      return;
    }
    if ((ageValue !== null && (ageValue < 1 || ageValue > 120))
      || (heightValue !== null && (heightValue < 80 || heightValue > 260))
      || (weightValue !== null && (weightValue < 20 || weightValue > 400))) {
      setFormError('Check the age, height, and weight ranges and try again.');
      return;
    }

    const nutritionProfile: NutritionProfile = {
      nutrition_goal: nutritionGoal || null,
      age: ageValue,
      height_cm: heightValue,
      current_weight_kg: weightValue,
      activity_level: activityLevel || null,
    };
    const hasNutritionDetails = Object.values(nutritionProfile).some((value) => value !== null);
    const patch = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      countryCode,
      phoneNumber: normalizedPhone.phoneNumber ?? '',
      goals,
      cuisines,
      dietaryPreferences,
      dislikedIngredients: splitList(dislikedIngredients),
      cookingTimeMinutes: cookingTime ? Number(cookingTime) : null,
      ...(showNutrition ? { nutritionProfile: hasNutritionDetails ? nutritionProfile : null } : {}),
    };

    const result = await saveProgress(patch, data.onboardingStep, data.onboardingStatus);
    if (result.error) {
      setFormError(result.error);
    } else {
      setSaved(true);
    }
  };

  if (error) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        <p role="alert" className="text-sm text-[#a14f45]">{error}</p>
        <Button variant="outline" className="mt-4" onClick={refresh}>Try again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <header>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sage-800">Your account</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal-900">Settings</h1>
        <p className="mt-2 text-sm leading-6 text-charcoal-500">Update your profile and preferences whenever you like.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-[26px] border border-neutral-200/80 bg-white p-5 sm:p-7">
          <h2 className="font-display text-xl font-semibold text-charcoal-900">Profile</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-charcoal-800">First name</span>
              <input value={firstName} onChange={(event) => setFirstName(event.target.value)} maxLength={80} required className="field" autoComplete="given-name" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-charcoal-800">Last name</span>
              <input value={lastName} onChange={(event) => setLastName(event.target.value)} maxLength={80} required className="field" autoComplete="family-name" />
            </label>
          </div>
          <p className="mt-4 text-sm text-charcoal-500">Account email: <span className="font-medium text-charcoal-700">{user?.email ?? 'Unavailable'}</span></p>
          <div className="mt-5">
            <CountryPhoneFields
              idPrefix="settings"
              countryCode={countryCode}
              callingCountryCode={callingCountryCode}
              phoneNumber={phoneNumber}
              onCountryChange={(code, invalid) => {
                setCountryCode(code);
                setCountryQueryInvalid(invalid);
                if (code && !callingCountryCode) setCallingCountryCode(code);
              }}
              onCallingCountryChange={setCallingCountryCode}
              onPhoneNumberChange={setPhoneNumber}
            />
          </div>
        </section>

        <section className="space-y-6 rounded-[26px] border border-neutral-200/80 bg-white p-5 sm:p-7">
          <h2 className="font-display text-xl font-semibold text-charcoal-900">Your preferences</h2>
          <ChoiceCheckboxes legend="I want KULFOO to help me…" options={onboardingGoals} selected={goals} onChange={setGoals} />
          <ChoiceCheckboxes legend="Cuisines you enjoy" options={cuisineOptions} selected={cuisines} onChange={setCuisines} />
          <ChoiceCheckboxes legend="Dietary preferences" options={dietaryOptions} selected={dietaryPreferences} onChange={setDietaryPreferences} />
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-charcoal-800">Ingredients you dislike <span className="font-normal text-charcoal-400">(optional, comma-separated)</span></span>
            <textarea value={dislikedIngredients} onChange={(event) => setDislikedIngredients(event.target.value)} className="field min-h-24 py-3" />
          </label>
          <label className="block max-w-lg">
            <span className="mb-2 block text-sm font-semibold text-charcoal-800">Usual cooking time <span className="font-normal text-charcoal-400">(optional)</span></span>
            <select value={cookingTime} onChange={(event) => setCookingTime(event.target.value)} className="field">
              <option value="">Choose later</option>
              <option value="15">About 15 minutes</option>
              <option value="30">About 30 minutes</option>
              <option value="45">About 45 minutes</option>
              <option value="60">About an hour</option>
              <option value="90">More than an hour</option>
            </select>
          </label>
        </section>

        {showNutrition && (
          <section className="space-y-5 rounded-[26px] border border-neutral-200/80 bg-white p-5 sm:p-7">
            <div>
              <h2 className="font-display text-xl font-semibold text-charcoal-900">Nutrition profile</h2>
              <p className="mt-1 text-sm leading-6 text-charcoal-500">Optional details only. Targets are estimates and are not calculated from missing information.</p>
            </div>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-charcoal-800">Nutrition goal</span>
              <select value={nutritionGoal} onChange={(event) => setNutritionGoal(event.target.value as NutritionGoal | '')} className="field">
                <option value="">Choose later</option>
                {nutritionGoalOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-charcoal-800">Age</span>
                <input type="number" min="1" max="120" value={age} onChange={(event) => setAge(event.target.value)} className="field" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-charcoal-800">Height (cm)</span>
                <input type="number" min="80" max="260" step="0.1" value={height} onChange={(event) => setHeight(event.target.value)} className="field" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-charcoal-800">Current weight (kg)</span>
                <input type="number" min="20" max="400" step="0.1" value={weight} onChange={(event) => setWeight(event.target.value)} className="field" />
              </label>
            </div>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-charcoal-800">Activity level</span>
              <select value={activityLevel} onChange={(event) => setActivityLevel(event.target.value as ActivityLevel | '')} className="field">
                <option value="">Choose later</option>
                {activityLevelOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
            </label>
          </section>
        )}

        {(formError || error) && <p role="alert" className="text-sm text-[#a14f45]">{formError ?? error}</p>}
        {saved && <p role="status" className="text-sm text-sage-800">Your settings have been saved.</p>}
        <div className="flex justify-end"><Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button></div>
      </form>
    </div>
  );
}
