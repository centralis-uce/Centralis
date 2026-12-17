import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './authSchema';

const messages = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
  result.error?.issues.map((issue) => issue.message) ?? [];

describe('institutional email rule', () => {
  it('accepts an @uce.edu.ec email, ignoring case and spaces', () => {
    const result = loginSchema.safeParse({ email: '  Ana.Perez@UCE.edu.ec ', password: 'Password123' });
    expect(result.success).toBe(true);
    expect(result.success && result.data.email).toBe('ana.perez@uce.edu.ec');
  });

  it('rejects other domains with a clear message', () => {
    const result = loginSchema.safeParse({ email: 'ana@gmail.com', password: 'Password123' });
    expect(messages(result)).toContain('Only @uce.edu.ec institutional emails are allowed.');
  });

  it('rejects look-alike domains and malformed addresses', () => {
    expect(loginSchema.safeParse({ email: 'ana@uce.edu.ec.evil.com', password: 'Password123' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: '@uce.edu.ec', password: 'Password123' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'not an email@uce.edu.ec', password: 'Password123' }).success).toBe(false);
  });
});

describe('password and registration rules', () => {
  it('requires at least 8 characters', () => {
    const result = loginSchema.safeParse({ email: 'ana@uce.edu.ec', password: 'short' });
    expect(messages(result)).toContain('Password must contain at least 8 characters.');
  });

  it('requires a full name and a career to register', () => {
    const result = registerSchema.safeParse({
      email: 'ana@uce.edu.ec',
      password: 'Password123',
      fullName: 'An',
      career: ''
    });
    expect(messages(result)).toEqual(
      expect.arrayContaining([
        'Full name must contain at least 3 characters.',
        'Please select your engineering career.'
      ])
    );
  });
});
