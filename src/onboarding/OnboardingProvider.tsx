import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useAuth } from '@/auth/useAuth';
import { OnboardingContext, initialOnboardingData, type OnboardingData, type OnboardingPatch, type OnboardingSaveResult } from '@/onboarding/OnboardingContext';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

const loadErrorMessage = 'Unable to load your saved setup. Please try again.';
const saveErrorMessage = 'Unable to save your progress. Please try again.';

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const [data, setData] = useState<OnboardingData>(initialOnboardingData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const dataRef = useRef(data);
  const saveQueueRef = useRef(Promise.resolve());
  const pendingSavesRef = useRef(0);

  const refresh = useCallback(() => setRefreshVersion((version) => version + 1), []);

  useEffect(() => {
    let active = true;

    if (authLoading) return () => { active = false; };

    if (!userId) {
      dataRef.current = initialOnboardingData;
      setData(initialOnboardingData);
      setError(null);
      setLoading(false);
      return () => { active = false; };
    }

    setLoading(true);
    setError(null);

    const loadOnboardingData = async () => {
      try {
        const [profileResult, preferencesResult, nutritionResult] = await Promise.all([
          supabase.from('profiles').select('display_name, first_name, last_name, country_code, phone_number').eq('id', userId).maybeSingle(),
          supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
          supabase.from('nutrition_profiles').select('*').eq('user_id', userId).maybeSingle(),
        ]);

        if (profileResult.error || preferencesResult.error || nutritionResult.error) throw new Error('Unable to load onboarding data.');
        if (!active) return;

        const preferences = preferencesResult.data;
        const nutrition = nutritionResult.data;
        const displayName = profileResult.data?.display_name ?? '';
        const displayNameParts = displayName.trim().split(/\s+/).filter(Boolean);
        const loadedData: OnboardingData = {
          displayName,
          firstName: profileResult.data?.first_name ?? displayNameParts[0] ?? '',
          lastName: profileResult.data?.last_name ?? displayNameParts.slice(1).join(' '),
          countryCode: profileResult.data?.country_code ?? '',
          phoneNumber: profileResult.data?.phone_number ?? '',
          goals: preferences?.goals ?? [],
          cuisines: preferences?.cuisines ?? [],
          dislikedIngredients: preferences?.disliked_ingredients ?? [],
          dietaryPreferences: preferences?.dietary_preferences ?? [],
          cookingTimeMinutes: preferences?.cooking_time_minutes ?? null,
          onboardingStatus: preferences?.onboarding_status ?? 'in_progress',
          onboardingStep: preferences?.onboarding_step ?? 'purpose',
          nutritionProfile: nutrition ? {
            nutrition_goal: nutrition.nutrition_goal,
            age: nutrition.age,
            height_cm: nutrition.height_cm,
            current_weight_kg: nutrition.current_weight_kg,
            activity_level: nutrition.activity_level,
          } : null,
        };
        dataRef.current = loadedData;
        setData(loadedData);
      } catch {
        if (active) setError(loadErrorMessage);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadOnboardingData();
    return () => { active = false; };
  }, [authLoading, userId, refreshVersion]);

  const saveProgress = useCallback(async (
    patch: OnboardingPatch,
    nextStep: OnboardingData['onboardingStep'],
    status?: OnboardingData['onboardingStatus'],
  ): Promise<OnboardingSaveResult> => {
    if (!userId) return { error: saveErrorMessage };

    pendingSavesRef.current += 1;
    setSaving(true);
    const save = saveQueueRef.current.then(async (): Promise<OnboardingSaveResult> => {
      const currentData = dataRef.current;
      const nextData: OnboardingData = {
        ...currentData,
        ...patch,
        ...((patch.firstName !== undefined || patch.lastName !== undefined) && patch.displayName === undefined
          ? {
            displayName: [
              patch.firstName ?? currentData.firstName,
              patch.lastName ?? currentData.lastName,
            ].map((name) => name.trim()).filter(Boolean).join(' '),
          }
          : {}),
        onboardingStep: nextStep,
        onboardingStatus: status ?? currentData.onboardingStatus,
      };

      try {
        const profileUpdates: Database['public']['Tables']['profiles']['Update'] = {};
        if (patch.displayName !== undefined) profileUpdates.display_name = patch.displayName.trim() || null;
        if (patch.firstName !== undefined) profileUpdates.first_name = patch.firstName.trim() || null;
        if (patch.lastName !== undefined) profileUpdates.last_name = patch.lastName.trim() || null;
        if (patch.countryCode !== undefined) profileUpdates.country_code = patch.countryCode || null;
        if (patch.phoneNumber !== undefined) profileUpdates.phone_number = patch.phoneNumber || null;
        if ((patch.firstName !== undefined || patch.lastName !== undefined) && patch.displayName === undefined) {
          profileUpdates.display_name = nextData.displayName.slice(0, 80) || null;
        }

        if (Object.keys(profileUpdates).length > 0) {
          const { error: profileError } = await supabase.from('profiles').update(profileUpdates).eq('id', userId);
          if (profileError) throw profileError;
        }

        if ('nutritionProfile' in patch) {
          if (patch.nutritionProfile) {
            const { error: nutritionError } = await supabase.from('nutrition_profiles').upsert({
              user_id: userId,
              ...patch.nutritionProfile,
            }, { onConflict: 'user_id' });
            if (nutritionError) throw nutritionError;
          } else {
            const { error: nutritionError } = await supabase.from('nutrition_profiles').delete().eq('user_id', userId);
            if (nutritionError) throw nutritionError;
          }
        }

        const { error: preferencesError } = await supabase.from('user_preferences').upsert({
          user_id: userId,
          goals: nextData.goals,
          cuisines: nextData.cuisines,
          disliked_ingredients: nextData.dislikedIngredients,
          dietary_preferences: nextData.dietaryPreferences,
          cooking_time_minutes: nextData.cookingTimeMinutes,
          onboarding_status: nextData.onboardingStatus,
          onboarding_step: nextData.onboardingStep,
        }, { onConflict: 'user_id' });
        if (preferencesError) throw preferencesError;

        dataRef.current = nextData;
        setData(nextData);
        return { error: null };
      } catch {
        return { error: saveErrorMessage };
      } finally {
        pendingSavesRef.current -= 1;
        setSaving(pendingSavesRef.current > 0);
      }
    });

    saveQueueRef.current = save.then(() => undefined, () => undefined);
    return save;
  }, [userId]);

  const completeOnboarding = useCallback(
    () => saveProgress({}, 'complete', 'completed'),
    [saveProgress],
  );

  const value = useMemo(() => ({
    data,
    loading,
    saving,
    error,
    refresh,
    saveProgress,
    completeOnboarding,
  }), [data, loading, saving, error, refresh, saveProgress, completeOnboarding]);

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}
