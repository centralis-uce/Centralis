import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useAuthStore } from '../store/useAuthStore';

const MAX_RETRIES = 2;
const MAX_DELAY_MS = 8000;

/** Client errors (4xx) are final. Server errors and network failures are retried. */
export const shouldRetry = (failureCount: number, error: unknown): boolean => {
  if (failureCount >= MAX_RETRIES) {
    return false;
  }
  if (isAxiosError(error) && error.response) {
    return error.response.status >= 500;
  }
  return true;
};

/** Exponential backoff: 1s, 2s, 4s... capped at 8s. */
export const retryDelay = (attempt: number): number =>
  Math.min(1000 * 2 ** attempt, MAX_DELAY_MS);

const handleUnauthorized = (error: unknown): void => {
  if (isAxiosError(error) && error.response?.status === 401) {
    useAuthStore.getState().logout();
  }
};

/**
 * Cached data stays fresh for 1 minute and is kept for 30 minutes, so the UI keeps
 * showing the last good data when the backend is temporarily down.
 */
export const createQueryClient = (): QueryClient =>
  new QueryClient({
    queryCache: new QueryCache({ onError: handleUnauthorized }),
    mutationCache: new MutationCache({ onError: handleUnauthorized }),
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 30 * 60_000,
        retry: shouldRetry,
        retryDelay,
        refetchOnWindowFocus: false
      },
      mutations: { retry: 0 }
    }
  });

export const queryClient = createQueryClient();

// Never show one user's cached data to the next user: clear the cache on logout.
useAuthStore.subscribe((state, previous) => {
  if (previous.user && !state.user) {
    queryClient.clear();
  }
});
