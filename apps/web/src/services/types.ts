/** Shapes returned by the Centralis Core API. */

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

export interface ApiErrorBody {
  status: number;
  error: string;
  message: string;
}
