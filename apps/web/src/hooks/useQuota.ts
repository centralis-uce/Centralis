import { useQuery } from '@tanstack/react-query';
import { fetchQuota } from '../services/documentsApi';
import { useAuthStore } from '../store/useAuthStore';

export const quotaKey = (email?: string) => ['quota', email] as const;

/** Query 2: storage quota usage of the signed-in user. */
export const useQuota = () => {
  const email = useAuthStore((state) => state.user?.email);
  return useQuery({
    queryKey: quotaKey(email),
    queryFn: fetchQuota,
    enabled: Boolean(email)
  });
};
