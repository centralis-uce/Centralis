import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '../store/useAuthStore';
import { renderWithQuery } from '../test/renderWithQuery';
import { LoginForm } from './LoginForm';

vi.mock('../services/authApi', () => ({ loginRequest: vi.fn(), registerRequest: vi.fn() }));

import { loginRequest } from '../services/authApi';

const apiError = (status: number, message: string) =>
  Object.assign(new Error(message), { isAxiosError: true, response: { status, data: { message } } });

const fill = async (email: string, password: string) => {
  await userEvent.type(screen.getByLabelText(/Institutional Email/), email);
  await userEvent.type(screen.getByLabelText(/Password/), password);
};

const signInButton = (name = 'Sign In') => screen.getByRole('button', { name });

describe('LoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.getState().logout();
  });

  it('explains the domain rule and blocks submission for a non-institutional email', async () => {
    renderWithQuery(<LoginForm />);
    await fill('ana@gmail.com', 'Password123');
    await userEvent.tab();
    expect(await screen.findByRole('alert')).toHaveTextContent('Only @uce.edu.ec');
    expect(signInButton()).toBeDisabled();
  });

  it('calls the API with valid data', async () => {
    vi.mocked(loginRequest).mockResolvedValue({
      email: 'ana@uce.edu.ec',
      fullName: 'Ana',
      message: 'Login successful',
      token: '11111111-1111-1111-1111-111111111111.999.sig'
    });
    renderWithQuery(<LoginForm />);
    await fill('ana@uce.edu.ec', 'Password123');
    await waitFor(() => expect(signInButton()).toBeEnabled());
    await userEvent.click(signInButton());
    await waitFor(() =>
      expect(loginRequest).toHaveBeenCalledWith({ email: 'ana@uce.edu.ec', password: 'Password123' })
    );
    await waitFor(() => expect(useAuthStore.getState().user?.email).toBe('ana@uce.edu.ec'));
  });

  it('shows the loading state while the request is running', async () => {
    vi.mocked(loginRequest).mockReturnValue(new Promise(() => undefined));
    renderWithQuery(<LoginForm />);
    await fill('ana@uce.edu.ec', 'Password123');
    await waitFor(() => expect(signInButton()).toBeEnabled());
    await userEvent.click(signInButton());
    expect(await screen.findByRole('button', { name: 'Signing in...' })).toBeDisabled();
  });

  it('shows the message sent by the server when the login fails', async () => {
    vi.mocked(loginRequest).mockRejectedValue(apiError(401, 'Invalid credentials'));
    renderWithQuery(<LoginForm />);
    await fill('ana@uce.edu.ec', 'Password123');
    await waitFor(() => expect(signInButton()).toBeEnabled());
    await userEvent.click(signInButton());
    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument();
    expect(signInButton()).toBeEnabled();
  });
});
