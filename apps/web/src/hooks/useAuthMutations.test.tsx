import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '../store/useAuthStore';
import { useUiStore } from '../store/useUiStore';
import { useLogin } from './useAuthMutations';

vi.mock('../services/authApi', () => ({ loginRequest: vi.fn(), registerRequest: vi.fn() }));

import { loginRequest } from '../services/authApi';

const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);

describe('useLogin', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.getState().logout();
    useUiStore.setState({ activeView: 'auth' });
  });

  it('stores the session and opens the workspace after a successful login', async () => {
    vi.mocked(loginRequest).mockResolvedValue({
      email: 'ana@uce.edu.ec',
      fullName: 'Ana Perez',
      message: 'Login successful',
      token: '11111111-1111-1111-1111-111111111111.999.sig'
    });
    const { result } = renderHook(() => useLogin(), { wrapper });

    result.current.mutate({ email: 'ana@uce.edu.ec', password: 'Password123' });

    await waitFor(() => expect(useAuthStore.getState().user?.email).toBe('ana@uce.edu.ec'));
    expect(useAuthStore.getState().token).toContain('11111111-1111-1111-1111-111111111111');
    expect(useUiStore.getState().activeView).toBe('workspace');
  });

  it('keeps the user signed out when the API rejects the credentials', async () => {
    vi.mocked(loginRequest).mockRejectedValue(new Error('401'));
    const { result } = renderHook(() => useLogin(), { wrapper });

    result.current.mutate({ email: 'ana@uce.edu.ec', password: 'wrong-password' });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(useAuthStore.getState().user).toBeNull();
    expect(useUiStore.getState().activeView).toBe('auth');
  });
});
