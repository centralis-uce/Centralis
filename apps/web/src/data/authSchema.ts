import { z } from 'zod';
import { env } from '../config/env';

/** Institutional domain accepted by Centralis (VITE_ALLOWED_DOMAIN, default uce.edu.ec). */
export const INSTITUTIONAL_DOMAIN = `@${env.allowedDomain}`;

const uceEmailField = z
  .string()
  .trim()
  .toLowerCase()
  .email('Invalid email address format.')
  .refine((value) => value.endsWith(INSTITUTIONAL_DOMAIN), {
    message: `Only ${INSTITUTIONAL_DOMAIN} institutional emails are allowed.`
  });

/**
 * Validates login credentials client-side before any HTTP request.
 */
export const loginSchema = z.object({
  email: uceEmailField,
  password: z.string().min(8, 'Password must contain at least 8 characters.')
});

/**
 * Validates institutional registration input client-side.
 */
export const registerSchema = loginSchema.extend({
  fullName: z.string().trim().min(3, 'Full name must contain at least 3 characters.'),
  career: z.string().min(1, 'Please select your engineering career.')
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
