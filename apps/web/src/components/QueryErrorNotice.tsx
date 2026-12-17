import React from 'react';

interface QueryErrorNoticeProps {
  isError: boolean;
  hasCachedData: boolean;
  onRetry: () => void;
}

/** Shows a friendly notice instead of a broken screen when a request fails. */
export const QueryErrorNotice: React.FC<QueryErrorNoticeProps> = ({
  isError,
  hasCachedData,
  onRetry
}) => {
  if (!isError) {
    return null;
  }
  const message = hasCachedData
    ? 'The server is unreachable. Showing the last saved data.'
    : 'We could not load this information.';
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-800"
    >
      <span>{message}</span>
      <button type="button" onClick={onRetry} className="font-semibold underline">
        Retry
      </button>
    </div>
  );
};
