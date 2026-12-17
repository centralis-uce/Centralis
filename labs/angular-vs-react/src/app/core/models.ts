/** Contract of the Centralis API (same shapes as apps/web/src/services/types.ts). */

export interface AuthResponse {
  email: string;
  fullName: string;
  message: string;
  token: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  fileName: string;
  sizeBytes: number;
  status: string;
  createdAt: string;
}

export interface QuotaStatus {
  maxDocuments: number;
  usedDocuments: number;
  maxBytes: number;
  usedBytes: number;
}

/** What the documents page can show. React uses TanStack Query for this; Angular uses RxJS. */
export type ViewState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; documents: DocumentItem[]; quota: QuotaStatus };
