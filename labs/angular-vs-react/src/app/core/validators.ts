import { AbstractControl, ValidationErrors } from '@angular/forms';

const DOMAIN = '@uce.edu.ec';

/** Same rule as the Zod schema in apps/web: only institutional emails are accepted. */
export const institutionalEmail = (control: AbstractControl): ValidationErrors | null => {
  const value = String(control.value ?? '').trim().toLowerCase();
  return value === '' || value.endsWith(DOMAIN) ? null : { institutionalEmail: true };
};
