import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./apiClient', () => ({ apiClient: { get: vi.fn(), post: vi.fn() } }));

import { apiClient } from './apiClient';
import { fetchDocuments, fetchQuota, uploadDocument } from './documentsApi';

describe('documentsApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads the document list', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [{ id: '1' }] });
    await expect(fetchDocuments()).resolves.toEqual([{ id: '1' }]);
    expect(apiClient.get).toHaveBeenCalledWith('/api/documents');
  });

  it('loads the quota', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: { maxDocuments: 20 } });
    await expect(fetchQuota()).resolves.toEqual({ maxDocuments: 20 });
    expect(apiClient.get).toHaveBeenCalledWith('/api/documents/quota');
  });

  it('uploads the PDF as multipart form data', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({ data: { id: '1' } });
    const file = new File(['%PDF-1.4'], 'notes.pdf', { type: 'application/pdf' });

    await uploadDocument(file, 'My notes');

    const [url, body, config] = vi.mocked(apiClient.post).mock.calls[0];
    expect(url).toBe('/api/documents');
    expect((body as FormData).get('title')).toBe('My notes');
    expect((body as FormData).get('file')).toBeInstanceOf(File);
    expect(config?.headers?.['Content-Type']).toBe('multipart/form-data');
  });
});
