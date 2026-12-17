import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../test/renderWithQuery';
import { PdfUploadForm } from './PdfUploadForm';

vi.mock('../services/documentsApi', () => ({
  uploadDocument: vi.fn(),
  fetchDocuments: vi.fn(),
  fetchQuota: vi.fn()
}));

import { uploadDocument } from '../services/documentsApi';

const user = userEvent.setup({ applyAccept: false });
const pdf = () => new File(['%PDF-1.4'], 'notes.pdf', { type: 'application/pdf' });
const stored = { id: '1', title: 'x', fileName: 'notes.pdf', sizeBytes: 8, status: 'UPLOADED', createdAt: '' };

const setup = () => {
  const onSuccess = vi.fn();
  const onQuotaExceeded = vi.fn();
  renderWithQuery(<PdfUploadForm onSuccess={onSuccess} onQuotaExceeded={onQuotaExceeded} />);
  return { onSuccess, onQuotaExceeded };
};

const fillValid = async () => {
  await user.type(screen.getByLabelText(/Document Title/), 'Software Architecture Notes');
  await user.upload(screen.getByLabelText(/PDF File/), pdf());
};

const submit = () => screen.getByRole('button', { name: 'Upload PDF' });

describe('PdfUploadForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects a file that is not a PDF', async () => {
    setup();
    await user.upload(screen.getByLabelText(/PDF File/), new File(['text'], 'notes.txt', { type: 'text/plain' }));
    await user.tab();
    expect(await screen.findByText('Only .pdf files are supported.')).toBeInTheDocument();
    expect(submit()).toBeDisabled();
  });

  it('uploads a valid PDF and reports success', async () => {
    vi.mocked(uploadDocument).mockResolvedValue(stored);
    const { onSuccess } = setup();
    await fillValid();
    await waitFor(() => expect(submit()).toBeEnabled());
    await user.click(submit());
    await waitFor(() =>
      expect(uploadDocument).toHaveBeenCalledWith(expect.any(File), 'Software Architecture Notes')
    );
    await waitFor(() => expect(onSuccess).toHaveBeenCalledWith('Software Architecture Notes'));
  });

  it('opens the upgrade flow when the API answers 413', async () => {
    const error = Object.assign(new Error('413'), {
      isAxiosError: true,
      response: { status: 413, data: { message: 'Storage quota exceeded' } }
    });
    vi.mocked(uploadDocument).mockRejectedValue(error);
    const { onQuotaExceeded } = setup();
    await fillValid();
    await waitFor(() => expect(submit()).toBeEnabled());
    await user.click(submit());
    await waitFor(() => expect(onQuotaExceeded).toHaveBeenCalledWith('Storage quota exceeded'));
    expect(await screen.findByText('Storage quota exceeded')).toBeInTheDocument();
  });
});
