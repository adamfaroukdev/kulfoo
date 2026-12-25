import { useEffect, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import logo from '@/assets/KULFOO_Logo_no_bg.png';
import { Button } from '@/components/ui/Button';
import { ChoiceCheckboxes } from '@/onboarding/ChoiceCheckboxes';
import { useOnboarding } from '@/onboarding/useOnboarding';
import { activityLevelOptions, cuisineOptions, dietaryOptions, nutritionGoalOptions } from '@/onboarding/options';
import { isNutritionGoalRelevant, onboardingGoals, type ActivityLevel, type NutritionGoal, type NutritionProfile, type OnboardingGoal, type OnboardingStep } from '@/types/onboarding';

const stepOrder: OnboardingStep[] = ['purpose', 'food_preferences', 'cooking_habits', 'nutrition', 'complete'];

function splitList(value: string) {
  return [...new Set(value.split(',').map((item) => item.trim()).filter(Boolean))];
}

function optionalNumber(value: string) {
  return value.trim() ? Number(value) : null;
}

export function OnboardingPage() {
  const { data, loading, saving, error, saveProgress, completeOnboarding } = useOnboarding();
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

  useEffect(() => {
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
    return <main className="flex min-h-screen items-center justify-center bg-[#f7f8f5]"><p role="status">Loading your saved setup…</p></main>;
  }
  if (data.onboardingStatus === 'completed') return <Navigate to="/" replace />;

  const step = data.onboardingStep === 'completion'
    || (data.onboardingStep === 'nutrition' && !isNutritionGoalRelevant(data.goals))
    ? 'complete'
    : data.onboardingStep;
  const stepNumber = stepOrder.indexOf(step) + 1;
  const visibleError = formError ?? error;

  const saveStep = async (patch: Parameters<typeof saveProgress>[0], nextStep: OnboardingStep) => {
    setFormError(null);
    const result = await saveProgress(patch, nextStep);
    if (result.error) setFormError(result.error);
  };

  const handlePurposeSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (goals.length === 0) {
      setFormError('Choose at least one reason to use KULFOO.');
      return;
    }
    await saveStep({ goals }, 'food_preferences');
  };

  const foodPreferencesPatch = {
    cuisines,
    dietaryPreferences,
    dislikedIngredients: splitList(dislikedIngredients),
  };

  const handleFoodSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await saveStep(foodPreferencesPatch, 'cooking_habits');
  };

  const nextAfterCooking: OnboardingStep = isNutritionGoalRelevant(goals) ? 'nutrition' : 'completion';
  const stepBeforeCompletion: OnboardingStep = isNutritionGoalRelevant(goals) ? 'nutrition' : 'cooking_habits';

  const handleCookingSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await saveStep({ cookingTimeMinutes: cookingTime ? Number(cookingTime) : null }, nextAfterCooking);
  };

  const nutritionProfile: NutritionProfile = {
    nutrition_goal: nutritionGoal || null,
    age: optionalNumber(age),
    height_cm: optionalNumber(height),
    current_weight_kg: optionalNumber(weight),
    activity_level: activityLevel || null,
  };

  const handleNutritionSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ageValue = optionalNumber(age);
    const heightValue = optionalNumber(height);
    const weightValue = optionalNumber(weight);
    if ((ageValue !== null && (ageValue < 1 || ageValue > 120))
      || (heightValue !== null && (heightValue < 80 || heightValue > 260))
      || (weightValue !== null && (weightValue < 20 || weightValue > 400))) {
      setFormError('Check the age, height, and weight ranges and try again.');
      return;
    }
    await saveStep({ nutritionProfile }, 'completion');
  };

  const handleNutritionSkip = async () => {
    const hasNutritionDetails = Object.values(nutritionProfile).some((value) => value !== null);
    const patch = data.nutritionProfile && !hasNutritionDetails ? { nutritionProfile: null } : {};
    await saveStep(patch, 'completion');
  };

  const handleBack = async () => {
    if (step === 'food_preferences') {
      await saveStep(foodPreferencesPatch, 'purpose');
    } else if (step === 'cooking_habits') {
      await saveStep({ cookingTimeMinutes: cookingTime ? Number(cookingTime) : null }, 'food_preferences');
    } else if (step === 'nutrition') {
      await saveStep({ nutritionProfile }, 'cooking_habits');
    } else if (step === 'complete') {
      await saveStep({}, stepBeforeCompletion);
    }
  };

  const handleComplete = async () => {
    setFormError(null);
    const result = await completeOnboarding();
    if (result.error) setFormError(result.error);
  };

  return (
    <main className="min-h-screen bg-[#f7f8f5] px-4 py-7 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 flex items-center justify-between">
          <img src={logo} alt="KULFOO" className="h-auto w-32 object-contain" />
          <span className="text-xs font-medium text-charcoal-400">Your personal setup</span>
        </header>
        <section className="rounded-[28px] border border-neutral-200/80 bg-white p-5 shadow-[0_12px_40px_rgba(23,26,24,0.04)] sm:p-9">
          {step !== 'complete' && (
            <div className="mb-7">
              <div className="flex items-center justify-between gap-4 text-xs font-semibold text-charcoal-400">
                <span className="whitespace-nowrap">Step {stepNumber} of 5</span>
                <span className="ml-auto shrink-0 whitespace-nowrap">{Math.round((stepNumber / 5) * 100)}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-100">
                <div className="h-full rounded-full bg-sage-600 transition-all" style={{ width: `${(stepNumber / 5) * 100}%` }} />
              </div>
            </div>
          )}

          {step === 'purpose' && (
            <>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sage-800">First, what brings you here?</p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal-900">Make KULFOO yours</h1>
              <p className="mt-2 text-sm leading-6 text-charcoal-500">Choose all the things you would like help with. We’ll only ask follow-up questions that are relevant.</p>
              <form onSubmit={handlePurposeSubmit} className="mt-6 space-y-6">
                <ChoiceCheckboxes legend="I want to…" options={onboardingGoals} selected={goals} onChange={setGoals} />
                {visibleError && <p role="alert" className="text-sm text-[#a14f45]">{visibleError}</p>}
                <div className="flex justify-end"><Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Continue'}</Button></div>
              </form>
            </>
          )}

          {step === 'food_preferences' && (
            <>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sage-800">A little about your food</p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal-900">Your preferences</h1>
              <p className="mt-2 text-sm leading-6 text-charcoal-500">All of these are optional. You can update them later in Settings.</p>
              <form onSubmit={handleFoodSubmit} className="mt-6 space-y-6">
                <ChoiceCheckboxes legend="Cuisines you enjoy" options={cuisineOptions} selected={cuisines} onChange={setCuisines} />
                <ChoiceCheckboxes legend="Dietary preferences" options={dietaryOptions} selected={dietaryPreferences} onChange={setDietaryPreferences} />
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-charcoal-800">Ingredients you dislike <span className="font-normal text-charcoal-400">(optional)</span></span>
                  <textarea value={dislikedIngredients} onChange={(event) => setDislikedIngredients(event.target.value)} placeholder="Separate ingredients with commas" className="field min-h-24 py-3" />
                </label>
                {visibleError && <p role="alert" className="text-sm text-[#a14f45]">{visibleError}</p>}
                <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
                  <Button type="button" variant="ghost" onClick={handleBack} disabled={saving}>Back</Button>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row">
                    <Button type="button" variant="outline" onClick={() => saveStep({}, 'cooking_habits')} disabled={saving}>Skip for now</Button>
                    <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Continue'}</Button>
                  </div>
                </div>
              </form>
            </>
          )}

          {step === 'cooking_habits' && (
            <>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sage-800">Your everyday rhythm</p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal-900">Time for cooking</h1>
              <p className="mt-2 text-sm leading-6 text-charcoal-500">How much time do you usually have to cook? This is optional and helps KULFOO tailor future suggestions.</p>
              <form onSubmit={handleCookingSubmit} className="mt-6 space-y-6">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-charcoal-800">Usual cooking time <span className="font-normal text-charcoal-400">(optional)</span></span>
                  <select value={cookingTime} onChange={(event) => setCookingTime(event.target.value)} className="field">
                    <option value="">I’d like to decide later</option>
                    <option value="15">About 15 minutes</option>
                    <option value="30">About 30 minutes</option>
                    <option value="45">About 45 minutes</option>
                    <option value="60">About an hour</option>
                    <option value="90">More than an hour</option>
                  </select>
                </label>
                {visibleError && <p role="alert" className="text-sm text-[#a14f45]">{visibleError}</p>}
                <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
                  <Button type="button" variant="ghost" onClick={handleBack} disabled={saving}>Back</Button>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row">
                    <Button type="button" variant="outline" onClick={() => saveStep({ cookingTimeMinutes: null }, nextAfterCooking)} disabled={saving}>Skip for now</Button>
                    <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Continue'}</Button>
                  </div>
                </div>
              </form>
            </>
          )}

          {step === 'nutrition' && (
            <>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sage-800">Only because you asked</p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-charcoal-900">Your nutrition profile</h1>
              <p className="mt-2 text-sm leading-6 text-charcoal-500">These optional details may help inform future estimates. KULFOO won’t calculate targets from missing information.</p>
              <form onSubmit={handleNutritionSubmit} className="mt-6 space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-charcoal-800">Nutrition goal <span className="font-normal text-charcoal-400">(optional)</span></span>
                  <select value={nutritionGoal} onChange={(event) => setNutritionGoal(event.target.value as NutritionGoal | '')} className="field">
                    <option value="">Choose later</option>
                    {nutritionGoalOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                  </select>
                </label>
                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-charcoal-800">Age</span>
                    <input type="number" min="1" max="120" value={age} onChange={(event) => setAge(event.target.value)} className="field" placeholder="Optional" />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-charcoal-800">Height (cm)</span>
                    <input type="number" min="80" max="260" step="0.1" value={height} onChange={(event) => setHeight(event.target.value)} className="field" placeholder="Optional" />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-charcoal-800">Current weight (kg)</span>
                    <input type="number" min="20" max="400" step="0.1" value={weight} onChange={(event) => setWeight(event.target.value)} className="field" placeholder="Optional" />
                  </label>
                </div>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-charcoal-800">Activity level <span className="font-normal text-charcoal-400">(optional)</span></span>
                  <select value={activityLevel} onChange={(event) => setActivityLevel(event.target.value as ActivityLevel | '')} className="field">
                    <option value="">Choose later</option>
                    {activityLevelOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                  </select>
                </label>
                {visibleError && <p role="alert" className="text-sm text-[#a14f45]">{visibleError}</p>}
                <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
                  <Button type="button" variant="ghost" onClick={handleBack} disabled={saving}>Back</Button>
                  <div className="flex flex-col-reverse gap-2 sm:flex-row">
                    <Button type="button" variant="outline" onClick={handleNutritionSkip} disabled={saving}>Skip for now</Button>
                    <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Continue'}</Button>
                  </div>
                </div>
              </form>
            </>
          )}

          {step === 'complete' && (
            <div className="py-4 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sage-800">Ready when you are</p>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-charcoal-900">Your KULFOO is ready</h1>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-charcoal-500">You can refine your preferences and profile later in Settings. Nutrition details are optional, and no targets are estimated from missing information.</p>
              {visibleError && <p role="alert" className="mt-4 text-sm text-[#a14f45]">{visibleError}</p>}
              <div className="mt-7 flex flex-col-reverse justify-center gap-3 sm:flex-row">
                <Button type="button" variant="ghost" onClick={handleBack} disabled={saving}>Back</Button>
                <Button type="button" onClick={handleComplete} disabled={saving}>{saving ? 'Saving…' : 'Go to my dashboard'}</Button>
              </div>
            </div>
          )}

        </section>
      </div>
    </main>
  );
}
