import { useFormik } from 'formik';
import { emptyValues, registerSchema, RegisterValues } from '../schema';
import { PlainField } from './PlainField';

type Errors = Partial<Record<keyof RegisterValues, string>>;

/** Formik has no Zod resolver: the schema result is mapped to Formik errors by hand. */
const validate = (values: RegisterValues): Errors => {
  const result = registerSchema.safeParse(values);
  const errors: Errors = {};
  if (!result.success) {
    result.error.issues.forEach((issue) => {
      const key = issue.path[0] as keyof RegisterValues;
      errors[key] = errors[key] ?? issue.message;
    });
  }
  return errors;
};

export function FormikDemo() {
  const formik = useFormik<RegisterValues>({
    initialValues: emptyValues,
    validate,
    onSubmit: () => undefined
  });
  const fieldError = (name: keyof RegisterValues) =>
    formik.touched[name] ? formik.errors[name] : undefined;
  const bind = (name: keyof RegisterValues) => ({
    name,
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: fieldError(name)
  });

  return (
    <form onSubmit={formik.handleSubmit} noValidate>
      <PlainField label="Full name" {...bind('fullName')} />
      <PlainField label="Institutional email" type="email" {...bind('email')} />
      <PlainField label="Password" type="password" {...bind('password')} />
      <button type="submit" disabled={!formik.isValid || !formik.dirty}>Create account</button>
      {formik.submitCount > 0 && formik.isValid && <p role="status">Valid data submitted.</p>}
    </form>
  );
}
