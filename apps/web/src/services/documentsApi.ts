import { apiClient } from './apiClient';
import type { DocumentItem, QuotaStatus } from './types';

export const fetchDocuments = async (): Promise<DocumentItem[]> => {
  const { data } = await apiClient.get<DocumentItem[]>('/api/documents');
  return data;
};

export const fetchQuota = async (): Promise<QuotaStatus> => {
  const { data } = await apiClient.get<QuotaStatus>('/api/documents/quota');
  return data;
};

/** Sends the PDF as multipart/form-data (the API rejects JSON bodies with 415). */
export const uploadDocument = async (file: File, title?: string): Promise<DocumentItem> => {
  const form = new FormData();
  form.append('file', file);
  if (title) {
    form.append('title', title);
  }
  const { data } = await apiClient.post<DocumentItem>('/api/documents', form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data;
};
