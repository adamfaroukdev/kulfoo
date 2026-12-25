import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';

export type AuthActionResult = { error: string | null };

export type SignUpResult = AuthActionResult & {
  emailConfirmationRequired: boolean;
};

export type SignUpDetails = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  countryCode: string | null;
  phoneNumber: string | null;
};

export type AuthContextValue = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  initializationError: string | null;
  passwordRecovery: boolean;
  signUp: (details: SignUpDetails) => Promise<SignUpResult>;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  requestPasswordReset: (email: string) => Promise<AuthActionResult>;
  updatePassword: (password: string) => Promise<AuthActionResult>;
  signOut: () => Promise<AuthActionResult>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
