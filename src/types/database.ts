import type { ActivityLevel, NutritionGoal, OnboardingGoal, OnboardingStatus, OnboardingStep } from '@/types/onboarding';

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          first_name: string | null;
          last_name: string | null;
          country_code: string | null;
          phone_number: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          first_name?: string | null;
          last_name?: string | null;
          country_code?: string | null;
          phone_number?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          first_name?: string | null;
          last_name?: string | null;
          country_code?: string | null;
          phone_number?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_preferences: {
        Row: {
          user_id: string;
          goals: OnboardingGoal[];
          cuisines: string[];
          disliked_ingredients: string[];
          dietary_preferences: string[];
          cooking_time_minutes: number | null;
          onboarding_status: OnboardingStatus;
          onboarding_step: OnboardingStep;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          goals?: OnboardingGoal[];
          cuisines?: string[];
          disliked_ingredients?: string[];
          dietary_preferences?: string[];
          cooking_time_minutes?: number | null;
          onboarding_status?: OnboardingStatus;
          onboarding_step?: OnboardingStep;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          goals?: OnboardingGoal[];
          cuisines?: string[];
          disliked_ingredients?: string[];
          dietary_preferences?: string[];
          cooking_time_minutes?: number | null;
          onboarding_status?: OnboardingStatus;
          onboarding_step?: OnboardingStep;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [{
          foreignKeyName: 'user_preferences_user_id_fkey';
          columns: ['user_id'];
          isOneToOne: true;
          referencedRelation: 'profiles';
          referencedColumns: ['id'];
        }];
      };
      nutrition_profiles: {
        Row: {
          user_id: string;
          nutrition_goal: NutritionGoal | null;
          age: number | null;
          height_cm: number | null;
          current_weight_kg: number | null;
          activity_level: ActivityLevel | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          nutrition_goal?: NutritionGoal | null;
          age?: number | null;
          height_cm?: number | null;
          current_weight_kg?: number | null;
          activity_level?: ActivityLevel | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          nutrition_goal?: NutritionGoal | null;
          age?: number | null;
          height_cm?: number | null;
          current_weight_kg?: number | null;
          activity_level?: ActivityLevel | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [{
          foreignKeyName: 'nutrition_profiles_user_id_fkey';
          columns: ['user_id'];
          isOneToOne: true;
          referencedRelation: 'profiles';
          referencedColumns: ['id'];
        }];
      };
      policy_acceptances: {
        Row: {
          user_id: string;
          terms_version: string;
          privacy_version: string;
          accepted_at: string;
        };
        Insert: {
          user_id: string;
          terms_version: string;
          privacy_version: string;
          accepted_at?: string;
        };
        Update: {
          user_id?: string;
          terms_version?: string;
          privacy_version?: string;
          accepted_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
