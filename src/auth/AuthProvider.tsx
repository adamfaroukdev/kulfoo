import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { AuthContext, type AuthActionResult, type SignUpResult } from '@/auth/AuthContext';
import { supabase } from '@/lib/supabase';

const sessionError = 'Unable to verify your session. Please try again.';
const signUpError = 'Unable to create your account. Check your details and try again.';
const signInError = 'Unable to sign in. Check your email and password and try again.';
const signOutError = 'Unable to sign out. Please try again.';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [initializationError, setInitializationError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let receivedAuthEvent = false;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      receivedAuthEvent = true;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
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

  const signUp = useCallback(async (email: string, password: string): Promise<SignUpResult> => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });

      if (error) return { error: signUpError, emailConfirmationRequired: false };

      if (data.session) {
        setSession(data.session);
        setUser(data.session.user);
      }

      return { error: null, emailConfirmationRequired: !data.session };
    } catch {
      return { error: signUpError, emailConfirmationRequired: false };
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.session) return { error: signInError };

      setSession(data.session);
      setUser(data.session.user);
      setInitializationError(null);
      return { error: null };
    } catch {
      return { error: signInError };
    }
  }, []);

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) return { error: signOutError };

      setSession(null);
      setUser(null);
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
    signUp,
    signIn,
    signOut,
  }), [user, session, loading, initializationError, signUp, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
