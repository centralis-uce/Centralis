import type { DocumentItem as CardDocument, IndexingStatus } from '../components/DocumentCard';
import type { DocumentItem as ApiDocument } from '../services/types';

const BYTES_PER_MB = 1024 * 1024;

const STATUS_MAP: Record<string, IndexingStatus> = {
  UPLOADED: 'PENDING',
  PROCESSING: 'INDEXING',
  READY: 'INDEXED',
  FAILED: 'FAILED'
};

/**
 * Converts a document returned by the API into the shape the library card draws.
 * The API does not provide course, career or page count yet, so those stay empty.
 */
export const toCardDocument = (doc: ApiDocument): CardDocument => ({
  id: doc.id,
  title: doc.title,
  courseCode: '',
  career: '',
  mode: 'PERSONAL',
  pageCount: 0,
  fileSizeMb: Number((doc.sizeBytes / BYTES_PER_MB).toFixed(1)),
  indexingStatus: STATUS_MAP[doc.status] ?? 'PENDING',
  uploadedAt: doc.createdAt,
  fileUrl: ''
});
