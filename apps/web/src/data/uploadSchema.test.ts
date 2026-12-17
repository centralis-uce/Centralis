import { describe, expect, it } from 'vitest';
import { createPdfUploadSchema } from './uploadSchema';

const MB = 1024 * 1024;
const pdf = (name = 'notes.pdf', size = 10): File =>
  new File([new Uint8Array(size)], name, { type: 'application/pdf' });
const base = { title: 'Software Architecture', courseCode: 'ISW-702' };

describe('createPdfUploadSchema', () => {
  const schema = createPdfUploadSchema(1);

  it('accepts a valid PDF', () => {
    expect(schema.safeParse({ ...base, file: pdf() }).success).toBe(true);
  });

  it('rejects files that are not PDFs', () => {
    const result = schema.safeParse({ ...base, file: pdf('notes.txt') });
    expect(result.success).toBe(false);
  });

  it('rejects files over the plan limit', () => {
    expect(schema.safeParse({ ...base, file: pdf('big.pdf', 2 * MB) }).success).toBe(false);
  });

  it('requires a file and a valid course code', () => {
    expect(schema.safeParse({ ...base, file: undefined }).success).toBe(false);
    expect(schema.safeParse({ ...base, courseCode: 'bad', file: pdf() }).success).toBe(false);
  });
});
