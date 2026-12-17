import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { emptyValues, registerSchema, RegisterValues } from '../schema';

const fields = [
  { name: 'fullName', label: 'Full name', type: 'text' },
  { name: 'email', label: 'Institutional email', type: 'email' },
  { name: 'password', label: 'Password', type: 'password' }
] as const;

/** Material UI TextField is a controlled component, so React Hook Form needs a Controller. */
export function MuiDemo() {
  const { control, handleSubmit, formState: { isValid } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: emptyValues
  });

  return (
    <form onSubmit={handleSubmit(() => undefined)} noValidate>
      <Stack spacing={2}>
        {fields.map(({ name, label, type }) => (
          <Controller
            key={name}
            name={name}
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                type={type}
                label={label}
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                fullWidth
              />
            )}
          />
        ))}
        <Button type="submit" variant="contained" disabled={!isValid}>Create account</Button>
      </Stack>
    </form>
  );
}
