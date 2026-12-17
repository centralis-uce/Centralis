import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useFilterStore } from '../store/useFilterStore';
import { useUiStore } from '../store/useUiStore';
import { DocumentList } from './DocumentList';

vi.mock('../hooks/useDocuments', () => ({ useDocuments: vi.fn() }));

import { useDocuments } from '../hooks/useDocuments';

const apiDoc = {
  id: 'd1',
  title: 'Software Architecture Notes',
  fileName: 'notes.pdf',
  sizeBytes: 2 * 1024 * 1024,
  status: 'UPLOADED',
  createdAt: '2026-12-02T22:24:39Z'
};

const mockQuery = (overrides: object) =>
  vi.mocked(useDocuments).mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
    ...overrides
  } as unknown as ReturnType<typeof useDocuments>);

const renderList = () =>
  render(<DocumentList onSelectDocument={vi.fn()} onRequestUpload={vi.fn()} />);

describe('DocumentList', () => {
  beforeEach(() => {
    useFilterStore.getState().resetFilters();
    useUiStore.setState({ repositoryMode: 'PERSONAL' });
  });

  it('shows the documents returned by the API', () => {
    mockQuery({ data: [apiDoc] });
    renderList();
    expect(screen.getByText('Software Architecture Notes')).toBeInTheDocument();
    expect(screen.getByText('2 MB')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('shows the empty state when there are no documents', () => {
    mockQuery({ data: [] });
    renderList();
    expect(screen.getByText('No documents match your filter criteria.')).toBeInTheDocument();
  });

  it('keeps the cached documents and shows a notice when the server is down', () => {
    mockQuery({ data: [apiDoc], isError: true });
    renderList();
    expect(screen.getByRole('alert')).toHaveTextContent('Showing the last saved data');
    expect(screen.getByText('Software Architecture Notes')).toBeInTheDocument();
  });

  it('filters the list with the search box', async () => {
    mockQuery({ data: [apiDoc] });
    renderList();
    await userEvent.type(screen.getByPlaceholderText('Search documents...'), 'zzz');
    expect(await screen.findByText('No documents match your filter criteria.')).toBeInTheDocument();
  });
});
