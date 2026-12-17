import { z } from 'zod';

/**
 * Validates document search filter input client-side before filtering datasets.
 */
export const filterSchema = z.object({
  query: z
    .string()
    .max(80, 'Search query cannot exceed 80 characters.')
    .regex(/^[a-zA-Z0-9\s\-_.]*$/, 'Only letters, numbers, spaces, and hyphens are allowed.')
});

export type FilterFormData = z.infer<typeof filterSchema>;
