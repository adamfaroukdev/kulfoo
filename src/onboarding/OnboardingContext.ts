import { createContext } from 'react';
import type { ActivityLevel, NutritionGoal, NutritionProfile, OnboardingGoal, OnboardingStatus, OnboardingStep } from '@/types/onboarding';

export type OnboardingData = {
  displayName: string;
  firstName: string;
  lastName: string;
  countryCode: string;
  phoneNumber: string;
  goals: OnboardingGoal[];
  cuisines: string[];
  dislikedIngredients: string[];
  dietaryPreferences: string[];
  cookingTimeMinutes: number | null;
  onboardingStatus: OnboardingStatus;
  onboardingStep: OnboardingStep;
  nutritionProfile: NutritionProfile | null;
};

export type OnboardingPatch = Partial<Pick<
  OnboardingData,
  'displayName' | 'firstName' | 'lastName' | 'countryCode' | 'phoneNumber' | 'goals' | 'cuisines' | 'dislikedIngredients' | 'dietaryPreferences' | 'cookingTimeMinutes'
>> & {
  nutritionProfile?: NutritionProfile | null;
};

export type OnboardingSaveResult = { error: string | null };

export type OnboardingContextValue = {
  data: OnboardingData;
  loading: boolean;
  saving: boolean;
  error: string | null;
  refresh: () => void;
  saveProgress: (patch: OnboardingPatch, nextStep: OnboardingStep, status?: OnboardingStatus) => Promise<OnboardingSaveResult>;
  completeOnboarding: () => Promise<OnboardingSaveResult>;
};

export const initialOnboardingData: OnboardingData = {
  displayName: '',
  firstName: '',
  lastName: '',
  countryCode: '',
  phoneNumber: '',
  goals: [],
  cuisines: [],
  dislikedIngredients: [],
  dietaryPreferences: [],
  cookingTimeMinutes: null,
  onboardingStatus: 'in_progress',
  onboardingStep: 'purpose',
  nutritionProfile: null,
};

export const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export type { ActivityLevel, NutritionGoal, NutritionProfile, OnboardingGoal, OnboardingStatus, OnboardingStep };
