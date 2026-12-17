import { z } from 'zod';

/** The same Zod schema is reused by every demo, so only the form layer changes. */
export const registerSchema = z.object({
  fullName: z.string().trim().min(3, 'Full name must contain at least 3 characters.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .refine((value) => value.endsWith('@uce.edu.ec'), {
      message: 'Only @uce.edu.ec institutional emails are allowed.'
    }),
  password: z.string().min(8, 'Password must contain at least 8 characters.')
});

export type RegisterValues = z.infer<typeof registerSchema>;

export const emptyValues: RegisterValues = { fullName: '', email: '', password: '' };
