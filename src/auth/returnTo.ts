type RedirectState = {
  from?: {
    pathname?: unknown;
    search?: unknown;
    hash?: unknown;
  };
};

export function getReturnTo(state: unknown): string {
  if (!state || typeof state !== 'object') return '/';

  const from = (state as RedirectState).from;
  if (
    typeof from?.pathname !== 'string'
    || !from.pathname.startsWith('/')
    || from.pathname.startsWith('//')
  ) {
    return '/';
  }

  const search = typeof from.search === 'string' ? from.search : '';
  const hash = typeof from.hash === 'string' ? from.hash : '';
  return `${from.pathname}${search}${hash}`;
}
