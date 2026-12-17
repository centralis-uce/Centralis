import { describe, expect, it } from 'vitest';
import { toCardDocument } from './documentMapper';

const apiDoc = {
  id: 'd1',
  title: 'Architecture notes',
  fileName: 'notes.pdf',
  sizeBytes: 3 * 1024 * 1024,
  status: 'UPLOADED',
  createdAt: '2026-12-02T22:24:39Z'
};

describe('toCardDocument', () => {
  it('converts bytes to megabytes and keeps the basic fields', () => {
    const card = toCardDocument(apiDoc);
    expect(card.fileSizeMb).toBe(3);
    expect(card.title).toBe('Architecture notes');
    expect(card.uploadedAt).toBe('2026-12-02T22:24:39Z');
    expect(card.mode).toBe('PERSONAL');
  });

  it('maps API statuses to indexing statuses', () => {
    expect(toCardDocument({ ...apiDoc, status: 'UPLOADED' }).indexingStatus).toBe('PENDING');
    expect(toCardDocument({ ...apiDoc, status: 'PROCESSING' }).indexingStatus).toBe('INDEXING');
    expect(toCardDocument({ ...apiDoc, status: 'READY' }).indexingStatus).toBe('INDEXED');
    expect(toCardDocument({ ...apiDoc, status: 'FAILED' }).indexingStatus).toBe('FAILED');
  });

  it('falls back to PENDING for unknown statuses', () => {
    expect(toCardDocument({ ...apiDoc, status: 'SOMETHING_NEW' }).indexingStatus).toBe('PENDING');
  });
});
