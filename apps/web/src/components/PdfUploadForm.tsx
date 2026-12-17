import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { STORAGE_PLANS } from '../data/plans';
import { createPdfUploadSchema, PdfUploadFormData } from '../data/uploadSchema';
import { useQuota } from '../hooks/useQuota';
import { useUploadDocument } from '../hooks/useUploadDocument';
import { getErrorMessage, getStatus } from '../services/apiError';
import { useAuthStore } from '../store/useAuthStore';
import { FormField } from '../poc/FormField';

interface PdfUploadFormProps {
  onQuotaExceeded: (reason: string) => void;
  onSuccess: (title: string) => void;
}

/**
 * Real PDF upload: Zod validates the selected file, then the API stores it.
 * The API answers 413 when the storage quota is exceeded.
 */
export const PdfUploadForm: React.FC<PdfUploadFormProps> = ({
  onQuotaExceeded,
  onSuccess
}) => {
  const plan = useAuthStore((state) => state.plan);
  const activePlan = STORAGE_PLANS[plan];
  const quota = useQuota();
  const upload = useUploadDocument();

  const { register, handleSubmit, reset, formState: { errors, isValid } } = useForm<PdfUploadFormData>({
    resolver: zodResolver(createPdfUploadSchema(activePlan.maxFileSizeMb)),
    mode: 'onTouched',
    defaultValues: { title: '', courseCode: 'ISW-702' }
  });

  const onSubmit = (data: PdfUploadFormData) => {
    const current = quota.data;
    if (current && current.usedBytes + data.file.size > current.maxBytes) {
      onQuotaExceeded('This file exceeds your remaining storage quota.');
      return;
    }
    upload.mutate(
      { file: data.file, title: data.title },
      {
        onSuccess: () => {
          onSuccess(data.title);
          reset();
        },
        onError: (error) => {
          if (getStatus(error) === 413) {
            onQuotaExceeded(getErrorMessage(error));
          }
        }
      }
    );
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="p-4 border-2 border-dashed border-stone rounded-xl bg-amberBrand/5 space-y-3"
    >
      <h3 className="text-sm font-semibold text-textMain">Upload Academic PDF</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField id="uploadTitle" label="Document Title" error={errors.title} required>
          {(props) => <input {...props} placeholder="Software Architecture Notes" {...register('title')} />}
        </FormField>
        <FormField id="uploadCourse" label="Course Code" error={errors.courseCode} required>
          {(props) => <input {...props} placeholder="ISW-702" {...register('courseCode')} />}
        </FormField>
        <FormField id="uploadFile" label="PDF File" error={errors.file} required>
          {(props) => <input {...props} type="file" accept="application/pdf,.pdf" {...register('file')} />}
        </FormField>
      </div>
      {upload.isError && (
        <p role="alert" className="text-xs text-red-600">{getErrorMessage(upload.error)}</p>
      )}
      <button
        type="submit"
        disabled={!isValid || upload.isPending}
        className="px-4 py-2 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold disabled:bg-stone disabled:text-muted transition"
      >
        {upload.isPending ? 'Uploading...' : 'Upload PDF'}
      </button>
    </form>
  );
};
