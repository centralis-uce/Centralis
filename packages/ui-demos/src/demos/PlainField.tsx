import React from 'react';

interface PlainFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

/** Accessible unstyled field used by the React Hook Form and Formik demos. */
export const PlainField = React.forwardRef<HTMLInputElement, PlainFieldProps>(
  ({ label, error, id, ...inputProps }, ref) => {
    const fieldId = id ?? inputProps.name ?? label;
    return (
      <div style={{ marginBottom: 12 }}>
        <label htmlFor={fieldId} style={{ display: 'block', fontWeight: 600 }}>{label}</label>
        <input
          {...inputProps}
          id={fieldId}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          style={{ width: '100%', padding: 8, boxSizing: 'border-box' }}
        />
        {error && (
          <p id={`${fieldId}-error`} role="alert" style={{ color: '#b91c1c', margin: '4px 0 0' }}>
            {error}
          </p>
        )}
      </div>
    );
  }
);

PlainField.displayName = 'PlainField';
