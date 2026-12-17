import React from 'react';
import { FieldError } from 'react-hook-form';

interface FormFieldProps {
  id: string;
  label: string;
  error?: FieldError;
  required?: boolean;
  children: (props: {
    id: string;
    'aria-invalid': boolean;
    'aria-describedby'?: string;
    className: string;
  }) => React.ReactNode;
}

/**
 * Accessible form field wrapper styled with Figma Stone (#D9D4C7) borders
 * and Terracotta (#B4502A) focus rings.
 */
export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  error,
  required = false,
  children
}) => {
  const errorId = `${id}-error`;
  const baseInputStyle =
    'w-full px-3 py-2 border rounded-lg transition-colors text-sm focus:outline-none focus:ring-2';
  const stateStyle = error
    ? 'border-red-600 focus:ring-red-300 bg-red-50/40'
    : 'border-stone focus:ring-terracotta/30 focus:border-terracotta bg-white';

  return (
    <div className="flex flex-col gap-1 text-left">
      <label htmlFor={id} className="text-xs font-semibold text-textMain">
        {label} {required && <span className="text-terracotta">*</span>}
      </label>
      {children({
        id,
        'aria-invalid': !!error,
        'aria-describedby': error ? errorId : undefined,
        className: `${baseInputStyle} ${stateStyle}`
      })}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-600 mt-0.5">
          {error.message}
        </p>
      )}
    </div>
  );
};
