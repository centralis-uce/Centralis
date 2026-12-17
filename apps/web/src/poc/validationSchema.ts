import { z } from 'zod';

export const institutionalCareers = [
  'Information Systems Engineering',
  'Computer Science',
  'Software Engineering'
] as const;

export const registrationSchema = z.object({
  fullName: z
    .string()
    .min(3, 'Full name must contain at least 3 characters')
    .max(60, 'Full name cannot exceed 60 characters')
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, 'Name can only contain letters and spaces'),
  
  email: z
    .string()
    .min(1, 'Institutional email is required')
    .email('Invalid email address format')
    .refine(
      (val) => val.trim().toLowerCase().endsWith('@uce.edu.ec'),
      {
        message: 'Restricted domain: only @uce.edu.ec addresses are permitted'
      }
    ),
  
  career: z
    .string()
    .min(1, 'Please select your academic engineering program')
    .refine(
      (val) => (institutionalCareers as readonly string[]).includes(val),
      {
        message: 'Selected program is not an accredited FICA engineering degree'
      }
    ),

  acceptHonorCode: z
    .boolean()
    .refine((val) => val === true, {
      message: 'You must accept the UCE Academic Integrity Honor Code'
    })
});

export type RegistrationFormData = z.infer<typeof registrationSchema>;
