import { vi } from 'vitest';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';

type AuthListener = (event: AuthChangeEvent, session: Session | null) => void;
type AuthResponse = {
  data: { session: Session | null; user: User | null };
  error: Error | null;
};
type SessionResponse = {
  data: { session: Session | null };
  error: Error | null;
};
type TableName = 'profiles' | 'user_preferences' | 'nutrition_profiles';
type MockRow = Record<string, unknown>;
type DatabaseResult = { data: MockRow | null; error: Error | null };
type QueryBuilder = {
  select: (columns?: string) => QueryBuilder;
  eq: (column: string, value: unknown) => QueryBuilder;
  maybeSingle: () => Promise<DatabaseResult>;
  update: (values: MockRow) => QueryBuilder;
  upsert: (values: MockRow, options?: { onConflict?: string }) => Promise<DatabaseResult>;
  delete: () => QueryBuilder;
  then: <TResult1 = DatabaseResult, TResult2 = never>(
    onfulfilled?: ((value: DatabaseResult) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ) => Promise<TResult1 | TResult2>;
};

export const authMockState: {
  session: Session | null;
  listener: AuthListener | null;
} = {
  session: null,
  listener: null,
};

export const unsubscribeMock = vi.fn();

export const databaseMockState: {
  rows: Record<TableName, MockRow | null>;
  errors: Partial<Record<TableName, Error>>;
  writes: Array<{ table: TableName; values: MockRow }>;
} = {
  rows: { profiles: null, user_preferences: null, nutrition_profiles: null },
  errors: {},
  writes: [],
};

function createQuery(table: TableName): QueryBuilder {
  let deleting = false;
  let deleteFilter: { column: string; value: unknown } | null = null;
  let updateValues: MockRow | null = null;
  let updateFilter: { column: string; value: unknown } | null = null;
  const getResult = (): DatabaseResult => ({
    data: databaseMockState.rows[table],
    error: databaseMockState.errors[table] ?? null,
  });

  const query: QueryBuilder = {
    select: () => query,
    eq: (column, value) => {
      if (deleting) deleteFilter = { column, value };
      if (updateValues) updateFilter = { column, value };
      return query;
    },
    maybeSingle: async () => getResult(),
    update: (values) => {
      updateValues = values;
      return query;
    },
    upsert: async (values) => {
      const error = databaseMockState.errors[table] ?? null;
      if (error) return { data: null, error };
      databaseMockState.rows[table] = { ...databaseMockState.rows[table], ...values };
      databaseMockState.writes.push({ table, values });
      return { data: null, error: null };
    },
    delete: () => {
      deleting = true;
      return query;
    },
    then: (onfulfilled, onrejected) => {
      const result = getResult();
      const row = databaseMockState.rows[table];
      if (deleting && !result.error && deleteFilter && row?.[deleteFilter.column] === deleteFilter.value) {
        databaseMockState.rows[table] = null;
      }
      if (updateValues && !result.error && updateFilter && row?.[updateFilter.column] === updateFilter.value) {
        databaseMockState.rows[table] = { ...row, ...updateValues };
        databaseMockState.writes.push({ table, values: updateValues });
      }
      return Promise.resolve(result).then(onfulfilled, onrejected);
    },
  };
  return query;
}

export const supabase = {
  from: vi.fn<(table: TableName) => QueryBuilder>((table) => createQuery(table)),
  auth: {
    getSession: vi.fn<() => Promise<SessionResponse>>(),
    onAuthStateChange: vi.fn<(callback: AuthListener) => { data: { subscription: { unsubscribe: () => void } } }>(),
    signUp: vi.fn<(credentials: { email: string; password: string; options?: { emailRedirectTo?: string; data?: Record<string, unknown> } }) => Promise<AuthResponse>>(),
    signInWithPassword: vi.fn<(credentials: { email: string; password: string }) => Promise<AuthResponse>>(),
    resetPasswordForEmail: vi.fn<(email: string, options?: { redirectTo?: string }) => Promise<{ data: Record<string, never>; error: Error | null }>>(),
    updateUser: vi.fn<(attributes: { password: string }) => Promise<{ data: { user: User | null }; error: Error | null }>>(),
    signOut: vi.fn<() => Promise<{ error: Error | null }>>(),
    verifyOtp: vi.fn<(params: { token_hash: string; type: 'signup' }) => Promise<AuthResponse>>(),
  },
};

function setDefaultImplementations() {
  supabase.auth.getSession.mockImplementation(async () => ({
    data: { session: authMockState.session },
    error: null,
  }));
  supabase.auth.onAuthStateChange.mockImplementation((callback) => {
    authMockState.listener = callback;
    return { data: { subscription: { unsubscribe: unsubscribeMock } } };
  });
  supabase.auth.signUp.mockImplementation(async () => ({
    data: { session: authMockState.session, user: authMockState.session?.user ?? null },
    error: null,
  }));
  supabase.auth.signInWithPassword.mockImplementation(async () => ({
    data: { session: authMockState.session, user: authMockState.session?.user ?? null },
    error: null,
  }));
  supabase.auth.signOut.mockImplementation(async () => ({ error: null }));
  supabase.auth.resetPasswordForEmail.mockImplementation(async () => ({ data: {}, error: null }));
  supabase.auth.updateUser.mockImplementation(async () => ({
    data: { user: authMockState.session?.user ?? null },
    error: null,
  }));
  supabase.auth.verifyOtp.mockImplementation(async () => ({
    data: { session: authMockState.session, user: authMockState.session?.user ?? null },
    error: null,
  }));
}

export function resetSupabaseMock() {
  vi.clearAllMocks();
  authMockState.session = null;
  authMockState.listener = null;
  databaseMockState.rows = { profiles: null, user_preferences: null, nutrition_profiles: null };
  databaseMockState.errors = {};
  databaseMockState.writes = [];
  setDefaultImplementations();
}

export function createMockSession(email = 'person@kulfoo.test'): Session {
  const user: User = {
    id: 'mock-user-id',
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: {},
    aud: 'authenticated',
    created_at: '2026-01-01T00:00:00.000Z',
    email,
  };

  return {
    access_token: 'mock-access-token',
    refresh_token: 'mock-refresh-token',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: 1893456000,
    user,
  };
}

resetSupabaseMock();
