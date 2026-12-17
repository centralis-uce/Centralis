import { HttpErrorResponse } from '@angular/common/http';

/** Turns an HTTP failure into a short message that is safe to show to users. */
export const messageOf = (error: HttpErrorResponse): string => {
  if (error.status === 0) {
    return 'Cannot reach the server. Please try again in a moment.';
  }
  return error.error?.message || `Request failed (${error.status}).`;
};
