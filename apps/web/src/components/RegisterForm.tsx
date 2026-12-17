import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, RegisterFormData } from '../data/authSchema';
import { useRegister } from '../hooks/useAuthMutations';
import { institutionalCareers } from '../poc/validationSchema';
import { getErrorMessage } from '../services/apiError';
import { FormField } from '../poc/FormField';

/**
 * Institutional registration form: Zod validates @uce.edu.ec, then the real API is called.
 * The career field is collected for the UI only; the API does not store it yet.
 */
export const RegisterForm: React.FC = () => {
  const registerUser = useRegister();

  const { register, handleSubmit, formState: { errors, isValid } } =
    useForm<RegisterFormData>({
      resolver: zodResolver(registerSchema),
      mode: 'onTouched',
      defaultValues: { fullName: '', email: '', password: '', career: '' }
    });

  const onSubmit = (data: RegisterFormData) => {
    registerUser.mutate({ email: data.email, password: data.password, fullName: data.fullName });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <FormField id="regName" label="Full Name" error={errors.fullName} required>
        {(props) => <input {...props} placeholder="Bryan Flores" {...register('fullName')} />}
      </FormField>
      <FormField id="regEmail" label="Institutional Email" error={errors.email} required>
        {(props) => <input {...props} type="email" placeholder="bjflores@uce.edu.ec" {...register('email')} />}
      </FormField>
      <FormField id="regCareer" label="Academic Career" error={errors.career} required>
        {(props) => (
          <select {...props} {...register('career')}>
            <option value="">-- Select Degree --</option>
            {institutionalCareers.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        )}
      </FormField>
      <FormField id="regPassword" label="Password" error={errors.password} required>
        {(props) => <input {...props} type="password" placeholder="********" {...register('password')} />}
      </FormField>
      {registerUser.isError && (
        <p role="alert" className="text-xs text-red-600">{getErrorMessage(registerUser.error)}</p>
      )}
      <button
        type="submit"
        disabled={!isValid || registerUser.isPending}
        className="w-full py-2.5 px-4 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-sm font-semibold disabled:bg-stone disabled:text-muted transition"
      >
        {registerUser.isPending ? 'Creating account...' : 'Create Account'}
      </button>
    </form>
  );
};
