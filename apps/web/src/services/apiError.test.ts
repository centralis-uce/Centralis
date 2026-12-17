import { describe, expect, it } from 'vitest';
import { getErrorMessage, getStatus } from './apiError';

const axiosError = (response?: object): Error =>
  Object.assign(new Error('failed'), { isAxiosError: true, response });

describe('getErrorMessage', () => {
  it('explains that the server is unreachable when there is no response', () => {
    expect(getErrorMessage(axiosError())).toContain('Cannot reach the server');
  });

  it('shows the message sent by the API', () => {
    const error = axiosError({ status: 403, data: { message: 'Only @uce.edu.ec emails are allowed' } });
    expect(getErrorMessage(error)).toBe('Only @uce.edu.ec emails are allowed');
  });

  it('falls back to the status code and to a generic message', () => {
    expect(getErrorMessage(axiosError({ status: 500, data: {} }))).toBe('Request failed (500).');
    expect(getErrorMessage('boom')).toContain('Something went wrong');
  });

  it('reads the HTTP status', () => {
    expect(getStatus(axiosError({ status: 413 }))).toBe(413);
    expect(getStatus(new Error('x'))).toBeUndefined();
  });
});
