import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadDocument } from '../services/documentsApi';
import { useAuthStore } from '../store/useAuthStore';
import { documentsKey } from './useDocuments';
import { quotaKey } from './useQuota';

interface UploadInput {
  file: File;
  title?: string;
}

/** Mutation: uploads a PDF, then refreshes the document list and the quota. */
export const useUploadDocument = () => {
  const queryClient = useQueryClient();
  const email = useAuthStore((state) => state.user?.email);
  return useMutation({
    mutationFn: ({ file, title }: UploadInput) => uploadDocument(file, title),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: documentsKey(email) }),
        queryClient.invalidateQueries({ queryKey: quotaKey(email) })
      ])
  });
};
