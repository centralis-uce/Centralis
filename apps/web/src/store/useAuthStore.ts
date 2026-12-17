import { create } from 'zustand';

export type PlanTier = 'FREE' | 'PRO';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: 'STUDENT' | 'TEACHER' | 'ADMIN' | 'SUPERADMIN';
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  plan: PlanTier;
  setAuth: (user: AuthUser, token: string) => void;
  logout: () => void;
  upgradeToPro: () => void;
}

/**
 * Global session store (user, token, role, plan). Server data such as documents and
 * storage usage lives in TanStack Query, not here.
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  plan: 'FREE',
  setAuth: (user, token) => set({ user, token }),
  logout: () => set({ user: null, token: null }),
  upgradeToPro: () => set({ plan: 'PRO' })
}));
