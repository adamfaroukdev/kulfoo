import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { AuthContext, type AuthActionResult, type SignUpDetails, type SignUpResult } from '@/auth/AuthContext';
import { privacyVersion, termsVersion } from '@/auth/accountDetails';
import { supabase } from '@/lib/supabase';

const sessionError = 'Unable to verify your session. Please try again.';
const signUpError = 'Unable to create your account. Please check your details and try again.';
const signInError = 'Email or password is incorrect.';
const signOutError = 'Unable to sign out. Please try again.';
const resetRequestError = 'We could not process that request. Check your connection and try again.';
const passwordUpdateError = 'Unable to update your password. Please try again.';

function isNetworkError(error: unknown) {
  return error instanceof TypeError
    || (typeof error === 'object' && error !== null && 'name' in error && error.name === 'AuthRetryableFetchError');
}

function authErrorCode(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
    ? error.code
    : '';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [initializationError, setInitializationError] = useState<string | null>(null);
  const [passwordRecovery, setPasswordRecovery] = useState(false);

  useEffect(() => {
    let active = true;
    let receivedAuthEvent = false;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      receivedAuthEvent = true;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
      else if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') setPasswordRecovery(false);
      setInitializationError(null);
      setLoading(false);
    });

    const initializeSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (active && !receivedAuthEvent) {
          setSession(data.session);
          setUser(data.session?.user ?? null);
          setInitializationError(null);
        }
      } catch {
        if (active && !receivedAuthEvent) {
          setSession(null);
          setUser(null);
          setInitializationError(sessionError);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void initializeSession();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = useCallback(async (details: SignUpDetails): Promise<SignUpResult> => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: details.email,
        password: details.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            first_name: details.firstName,
            last_name: details.lastName,
            country_code: details.countryCode,
            phone_number: details.phoneNumber,
            terms_accepted: true,
            terms_version: termsVersion,
            privacy_version: privacyVersion,
          },
        },
      });

      if (error) {
        const code = authErrorCode(error);
        const message = isNetworkError(error)
          ? 'Connection problem. Check your internet connection and try again.'
          : ['email_exists', 'user_already_exists'].includes(code)
            ? 'This email may already be registered. Try signing in or resetting your password.'
            : signUpError;
        return { error: message, emailConfirmationRequired: false };
      }

      if (data.session) {
        setSession(data.session);
        setUser(data.session.user);
      }

      return { error: null, emailConfirmationRequired: !data.session };
    } catch {
      return {
        error: 'Connection problem. Check your internet connection and try again.',
        emailConfirmationRequired: false,
      };
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.session) {
        return {
          error: isNetworkError(error) ? 'Connection problem. Check your internet connection and try again.' : signInError,
        };
      }

      setSession(data.session);
      setUser(data.session.user);
      setPasswordRecovery(false);
      setInitializationError(null);
      return { error: null };
    } catch {
      return { error: 'Connection problem. Check your internet connection and try again.' };
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthActionResult> => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      if (error) {
        return {
          error: isNetworkError(error)
            ? 'Connection problem. Check your internet connection and try again.'
            : resetRequestError,
        };
      }
      return { error: null };
    } catch {
      return { error: 'Connection problem. Check your internet connection and try again.' };
    }
  }, []);

  const updatePassword = useCallback(async (password: string): Promise<AuthActionResult> => {
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        return {
          error: isNetworkError(error)
            ? 'Connection problem. Check your internet connection and try again.'
            : passwordUpdateError,
        };
      }
      return { error: null };
    } catch {
      return { error: 'Connection problem. Check your internet connection and try again.' };
    }
  }, []);

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) return { error: signOutError };

      setSession(null);
      setUser(null);
      setPasswordRecovery(false);
      return { error: null };
    } catch {
      return { error: signOutError };
    }
  }, []);

  const value = useMemo(() => ({
    user,
    session,
    loading,
    initializationError,
    passwordRecovery,
    signUp,
    signIn,
    requestPasswordReset,
    updatePassword,
    signOut,
  }), [user, session, loading, initializationError, passwordRecovery, signUp, signIn, requestPasswordReset, updatePassword, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
