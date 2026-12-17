import { describe, expect, it } from 'vitest';
import { toAuthUser } from './session';

describe('toAuthUser', () => {
  it('takes the user id from the token and defaults the role to STUDENT', () => {
    const user = toAuthUser({
      email: 'ana@uce.edu.ec',
      fullName: 'Ana Perez',
      message: 'Login successful',
      token: '5157fe75-216e-4db0-9ece-49990c7eae62.1796293357.signature'
    });
    expect(user).toEqual({
      id: '5157fe75-216e-4db0-9ece-49990c7eae62',
      fullName: 'Ana Perez',
      email: 'ana@uce.edu.ec',
      role: 'STUDENT'
    });
  });
});
