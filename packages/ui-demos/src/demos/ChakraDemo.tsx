import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button, ChakraProvider, FormControl, FormErrorMessage, FormLabel, Input, VStack
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { emptyValues, registerSchema, RegisterValues } from '../schema';

const fields = [
  { name: 'fullName', label: 'Full name', type: 'text' },
  { name: 'email', label: 'Institutional email', type: 'email' },
  { name: 'password', label: 'Password', type: 'password' }
] as const;

/** Chakra UI components (FormControl wires aria attributes) on top of React Hook Form. */
export function ChakraDemo() {
  const { register, handleSubmit, formState: { errors, isValid } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
    defaultValues: emptyValues
  });

  return (
    <ChakraProvider resetCSS={false}>
      <form onSubmit={handleSubmit(() => undefined)} noValidate>
        <VStack align="stretch" spacing={3}>
          {fields.map(({ name, label, type }) => (
            <FormControl key={name} isInvalid={Boolean(errors[name])}>
              <FormLabel>{label}</FormLabel>
              <Input type={type} {...register(name)} />
              <FormErrorMessage>{errors[name]?.message}</FormErrorMessage>
            </FormControl>
          ))}
          <Button type="submit" colorScheme="orange" isDisabled={!isValid}>Create account</Button>
        </VStack>
      </form>
    </ChakraProvider>
  );
}
