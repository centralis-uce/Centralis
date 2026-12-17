import { useQuery } from '@tanstack/react-query';
import { fetchDocuments } from '../services/documentsApi';
import { useAuthStore } from '../store/useAuthStore';

export const documentsKey = (email?: string) => ['documents', email] as const;

/** Query 1: documents of the signed-in user (server state lives in TanStack Query). */
export const useDocuments = () => {
  const email = useAuthStore((state) => state.user?.email);
  return useQuery({
    queryKey: documentsKey(email),
    queryFn: fetchDocuments,
    enabled: Boolean(email)
  });
};
