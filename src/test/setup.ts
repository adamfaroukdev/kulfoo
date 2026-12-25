import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { resetSupabaseMock } from '@/test/mocks/supabase';

vi.mock('@/lib/supabase', async () => import('@/test/mocks/supabase'));

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  resetSupabaseMock();
  window.history.replaceState({}, '', '/');
});
