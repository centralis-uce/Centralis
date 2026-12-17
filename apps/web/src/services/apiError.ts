import { isAxiosError } from 'axios';
import type { ApiErrorBody } from './types';

/** Turns any request failure into a short message that is safe to show to users. */
export const getErrorMessage = (error: unknown): string => {
  if (isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Please try again in a moment.';
    }
    return error.response.data?.message || `Request failed (${error.response.status}).`;
  }
  return 'Something went wrong. Please try again.';
};

export const getStatus = (error: unknown): number | undefined =>
  isAxiosError(error) ? error.response?.status : undefined;
