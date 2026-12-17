import React, { useMemo } from 'react';
import { filterDocumentsByCourse, getDocumentsByMode } from '../data/documents';
import { toCardDocument } from '../data/documentMapper';
import { useDocuments } from '../hooks/useDocuments';
import { useFilterStore } from '../store/useFilterStore';
import { useUiStore } from '../store/useUiStore';
import { DocumentCard, DocumentItem } from './DocumentCard';
import { DocumentFilters } from './DocumentFilters';
import { QueryErrorNotice } from './QueryErrorNotice';

interface DocumentListProps {
  isLoading?: boolean;
  selectedDocId?: string | null;
  onSelectDocument: (doc: DocumentItem) => void;
  onRequestUpload: () => void;
}

/**
 * Library grid (WEB-02). Personal documents come from the API through TanStack Query,
 * faculty documents are still curated static data. Uses stable doc.id keys,
 * a skeleton while loading and an empty state.
 */
export const DocumentList: React.FC<DocumentListProps> = ({
  isLoading = false,
  selectedDocId = null,
  onSelectDocument,
  onRequestUpload
}) => {
  const mode = useUiStore((state) => state.repositoryMode);
  const query = useFilterStore((state) => state.query);
  const courseFilter = useFilterStore((state) => state.courseFilter);
  const documents = useDocuments();
  const isPersonal = mode === 'PERSONAL';

  const personalDocs = useMemo(() => (documents.data ?? []).map(toCardDocument), [documents.data]);
  const modeDocs: DocumentItem[] = isPersonal
    ? personalDocs
    : (getDocumentsByMode('FACULTY') as DocumentItem[]);
  const byCourse = courseFilter === 'ALL'
    ? modeDocs
    : modeDocs.filter((d) => d.courseCode === courseFilter);
  const filteredDocs: DocumentItem[] = filterDocumentsByCourse(byCourse, query);
  const loading = isLoading || (isPersonal && documents.isLoading);

  return (
    <div className="space-y-4">
      <DocumentFilters />
      <QueryErrorNotice
        isError={isPersonal && documents.isError}
        hasCachedData={Boolean(documents.data)}
        onRetry={() => void documents.refetch()}
      />
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((id) => <div key={id} className="h-28 rounded-xl bg-stone/40 animate-pulse" />)}
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-stone rounded-xl bg-white">
          <p className="text-sm text-muted mb-3">No documents match your filter criteria.</p>
          <button type="button" onClick={onRequestUpload} className="px-4 py-2 text-xs font-semibold rounded-lg bg-terracotta text-white">
            Upload PDF
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDocs.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} isSelected={doc.id === selectedDocId} onSelect={onSelectDocument} />
          ))}
        </div>
      )}
    </div>
  );
};
