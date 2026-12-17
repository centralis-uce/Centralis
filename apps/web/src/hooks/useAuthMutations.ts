import { useMutation } from '@tanstack/react-query';
import {
  loginRequest,
  registerRequest,
  type LoginPayload,
  type RegisterPayload
} from '../services/authApi';
import { toAuthUser } from '../services/session';
import type { AuthResponse } from '../services/types';
import { useAuthStore } from '../store/useAuthStore';
import { useUiStore } from '../store/useUiStore';

/** Stores the session and opens the workspace after a successful login or registration. */
const useStartSession = () => {
  const setAuth = useAuthStore((state) => state.setAuth);
  const setActiveView = useUiStore((state) => state.setActiveView);
  return (response: AuthResponse): void => {
    setAuth(toAuthUser(response), response.token);
    setActiveView('workspace');
  };
};

export const useLogin = () => {
  const startSession = useStartSession();
  return useMutation({
    mutationFn: (payload: LoginPayload) => loginRequest(payload),
    onSuccess: startSession
  });
};

export const useRegister = () => {
  const startSession = useStartSession();
  return useMutation({
    mutationFn: (payload: RegisterPayload) => registerRequest(payload),
    onSuccess: startSession
  });
};
