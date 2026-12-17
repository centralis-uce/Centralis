import React from 'react';

export type IndexingStatus = 'PENDING' | 'INDEXING' | 'INDEXED' | 'FAILED';

export interface DocumentItem {
  id: string;
  title: string;
  courseCode: string;
  career: string;
  mode: 'PERSONAL' | 'FACULTY';
  pageCount: number;
  fileSizeMb: number;
  indexingStatus: IndexingStatus;
  uploadedAt: string;
  fileUrl: string;
}

interface DocumentCardProps {
  doc: DocumentItem;
  isSelected: boolean;
  onSelect: (doc: DocumentItem) => void;
}

const statusMeta: Record<IndexingStatus, { label: string; style: string }> = {
  INDEXED: { label: 'Ready', style: 'border-emerald-600 text-emerald-700 bg-emerald-50' },
  INDEXING: { label: 'Processing', style: 'border-blue-600 text-blue-700 bg-blue-50' },
  PENDING: { label: 'Pending', style: 'border-stone text-muted bg-paper' },
  FAILED: { label: 'Error', style: 'border-red-600 text-red-700 bg-red-50' }
};

/**
 * Academic PDF card matching Figma WEB-02 / MÓVIL-02 with status pill,
 * progress bar during indexing, error border state, and zero children.
 * The page count is only shown when it is known (API documents do not have it yet).
 */
export const DocumentCard: React.FC<DocumentCardProps> = ({ doc, isSelected, onSelect }) => {
  const { title, pageCount, fileSizeMb, indexingStatus } = doc;
  const isError = indexingStatus === 'FAILED';
  const meta = statusMeta[indexingStatus];
  const pagesLabel = pageCount > 0 ? `${pageCount} pages · ` : '';

  return (
    <button
      type="button"
      onClick={() => onSelect(doc)}
      className={`w-full text-left p-4 rounded-xl border bg-white transition flex flex-col justify-between gap-3 ${
        isError
          ? 'border-red-600'
          : isSelected
            ? 'border-terracotta ring-1 ring-terracotta'
            : 'border-stone hover:border-terracotta/60'
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
            isError ? 'bg-red-50 text-red-600' : 'bg-terracottaSoft text-terracotta'
          }`}
        >
          {isError ? '!' : '📄'}
        </span>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-textMain truncate">{title}</h3>
          <p className={`text-xs mt-0.5 ${isError ? 'text-red-600' : 'text-muted'}`}>
            {isError ? 'Could not read pages' : `${pagesLabel}${fileSizeMb} MB`}
          </p>
        </div>
        <span className="text-muted text-xs">&bull;&bull;&bull;</span>
      </div>
      {indexingStatus === 'INDEXING' && (
        <div className="w-full h-1.5 bg-stone/50 rounded-full overflow-hidden">
          <div className="h-full w-2/5 bg-terracotta rounded-full" />
        </div>
      )}
      <div>
        <span className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${meta.style}`}>
          {meta.label}
        </span>
      </div>
    </button>
  );
};
