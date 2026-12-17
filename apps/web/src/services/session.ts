import type { AuthUser } from '../store/useAuthStore';
import type { AuthResponse } from './types';

/**
 * Builds the session user from an API response. The token starts with the user id
 * (uuid.expiry.signature). Roles are not sent by the API yet, so everyone is a STUDENT.
 */
export const toAuthUser = (response: AuthResponse): AuthUser => ({
  id: response.token.split('.')[0],
  fullName: response.fullName,
  email: response.email,
  role: 'STUDENT'
});
