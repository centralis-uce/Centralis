import { describe, expect, it } from 'vitest';
import { createQueryClient, queryClient, retryDelay, shouldRetry } from './queryClient';

const httpError = (status: number): Error =>
  Object.assign(new Error('http error'), { isAxiosError: true, response: { status } });

const networkError = (): Error => Object.assign(new Error('network'), { isAxiosError: true });

describe('retry policy', () => {
  it('never retries client errors', () => {
    [400, 401, 403, 404, 413].forEach((status) => {
      expect(shouldRetry(0, httpError(status))).toBe(false);
    });
  });

  it('retries server errors and network failures at most twice', () => {
    expect(shouldRetry(0, httpError(503))).toBe(true);
    expect(shouldRetry(1, networkError())).toBe(true);
    expect(shouldRetry(2, networkError())).toBe(false);
  });

  it('uses a capped exponential backoff', () => {
    expect(retryDelay(0)).toBe(1000);
    expect(retryDelay(1)).toBe(2000);
    expect(retryDelay(10)).toBe(8000);
  });
});

describe('cache configuration', () => {
  it('keeps data fresh for 1 minute and cached for 30 minutes', () => {
    const queries = queryClient.getDefaultOptions().queries;
    expect(queries?.staleTime).toBe(60_000);
    expect(queries?.gcTime).toBe(30 * 60_000);
  });

  it('keeps the last good data when a refresh fails', async () => {
    const client = createQueryClient();
    const key = ['documents', 'student@uce.edu.ec'];
    await client.fetchQuery({ queryKey: key, queryFn: async () => ['cached'], staleTime: 0 });

    const failedRefresh = client.fetchQuery({
      queryKey: key,
      queryFn: async () => {
        throw new Error('backend down');
      },
      staleTime: 0,
      retry: false
    });

    await expect(failedRefresh).rejects.toThrow('backend down');
    expect(client.getQueryData(key)).toEqual(['cached']);
  });
});
