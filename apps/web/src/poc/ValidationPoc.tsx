import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registrationSchema, RegistrationFormData, institutionalCareers } from './validationSchema';
import { FormField } from './FormField';

export const ValidationPoc: React.FC = () => {
  const [data, setData] = useState<RegistrationFormData | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isValid, isSubmitting } } =
    useForm<RegistrationFormData>({
      resolver: zodResolver(registrationSchema),
      mode: 'onTouched'
    });

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-md border border-gray-200">
      <div className="border-b pb-3 mb-4 text-left">
        <h2 className="text-base font-bold text-gray-900">PoC 1: React Hook Form + Zod</h2>
        <p className="text-xs text-gray-500">Domain validation (@uce.edu.ec, mode: onTouched)</p>
      </div>

      <form onSubmit={handleSubmit(setData)} noValidate className="space-y-4">
        <FormField id="fullName" label="Full Name" error={errors.fullName} required>
          {(p) => <input {...p} placeholder="Bryan Flores" {...register('fullName')} />}
        </FormField>

        <FormField id="email" label="Institutional Email" error={errors.email} required>
          {(p) => <input {...p} type="email" placeholder="bjflores@uce.edu.ec" {...register('email')} />}
        </FormField>

        <FormField id="career" label="Academic Program" error={errors.career} required>
          {(p) => (
            <select {...p} {...register('career')}>
              <option value="">-- Select Degree --</option>
              {institutionalCareers.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
        </FormField>

        <div className="flex items-start gap-2 pt-1 text-left">
          <input id="honorCode" type="checkbox" className="mt-1" {...register('acceptHonorCode')} />
          <label htmlFor="honorCode" className="text-xs text-gray-600">
            I pledge adherence to the UCE Academic Integrity Honor Code.
          </label>
        </div>
        {errors.acceptHonorCode && (
          <p role="alert" className="text-xs text-red-600 text-left">{errors.acceptHonorCode.message}</p>
        )}

        <div className="pt-2 flex gap-2">
          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-medium rounded-md text-sm transition-all"
          >
            {isSubmitting ? 'Validating...' : 'Register Account'}
          </button>
          <button
            type="button"
            onClick={() => { reset(); setData(null); }}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-600 hover:bg-gray-50"
          >
            Reset
          </button>
        </div>
      </form>

      {data && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-left text-xs">
          <p className="font-bold text-green-800">Registration Validated Successfully</p>
          <p className="text-green-700 mt-1">User: {data.fullName} | Email: {data.email}</p>
        </div>
      )}
    </div>
  );
};
