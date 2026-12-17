import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, LoginFormData } from '../data/authSchema';
import { useLogin } from '../hooks/useAuthMutations';
import { getErrorMessage } from '../services/apiError';
import { FormField } from '../poc/FormField';

/**
 * Institutional login form: Zod validates @uce.edu.ec, then the real API is called.
 */
export const LoginForm: React.FC = () => {
  const login = useLogin();

  const { register, handleSubmit, formState: { errors, isValid } } =
    useForm<LoginFormData>({
      resolver: zodResolver(loginSchema),
      mode: 'onTouched',
      defaultValues: { email: '', password: '' }
    });

  const onSubmit = (data: LoginFormData) => {
    login.mutate({ email: data.email, password: data.password });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <FormField id="loginEmail" label="Institutional Email" error={errors.email} required>
        {(props) => <input {...props} type="email" placeholder="name@uce.edu.ec" {...register('email')} />}
      </FormField>
      <FormField id="loginPassword" label="Password" error={errors.password} required>
        {(props) => <input {...props} type="password" placeholder="********" {...register('password')} />}
      </FormField>
      {login.isError && (
        <p role="alert" className="text-xs text-red-600">{getErrorMessage(login.error)}</p>
      )}
      <button
        type="submit"
        disabled={!isValid || login.isPending}
        className="w-full py-2.5 px-4 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-sm font-semibold disabled:bg-stone disabled:text-muted transition"
      >
        {login.isPending ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  );
};
