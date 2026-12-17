import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { emptyValues, registerSchema, RegisterValues } from '../schema';
import { PlainField } from './PlainField';

/** React Hook Form + Zod: the stack used in apps/web (there styled with Tailwind). */
export function RhfDemo() {
  const { register, handleSubmit, formState: { errors, isValid, isSubmitSuccessful } } =
    useForm<RegisterValues>({
      resolver: zodResolver(registerSchema),
      mode: 'onChange',
      defaultValues: emptyValues
    });

  return (
    <form onSubmit={handleSubmit(() => undefined)} noValidate>
      <PlainField label="Full name" error={errors.fullName?.message} {...register('fullName')} />
      <PlainField label="Institutional email" type="email" error={errors.email?.message} {...register('email')} />
      <PlainField label="Password" type="password" error={errors.password?.message} {...register('password')} />
      <button type="submit" disabled={!isValid}>Create account</button>
      {isSubmitSuccessful && <p role="status">Valid data submitted.</p>}
    </form>
  );
}
