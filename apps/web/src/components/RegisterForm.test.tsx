import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '../store/useAuthStore';
import { renderWithQuery } from '../test/renderWithQuery';
import { RegisterForm } from './RegisterForm';

vi.mock('../services/authApi', () => ({ loginRequest: vi.fn(), registerRequest: vi.fn() }));

import { registerRequest } from '../services/authApi';

const fill = async (email: string, password: string) => {
  await userEvent.type(screen.getByLabelText(/Full Name/), 'Ana Perez');
  await userEvent.type(screen.getByLabelText(/Institutional Email/), email);
  await userEvent.selectOptions(screen.getByLabelText(/Academic Career/), 'Computer Science');
  await userEvent.type(screen.getByLabelText(/Password/), password);
};

const createButton = (name = 'Create Account') => screen.getByRole('button', { name });

describe('RegisterForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.getState().logout();
  });

  it('rejects an email outside the institutional domain', async () => {
    renderWithQuery(<RegisterForm />);
    await fill('ana@gmail.com', 'Password123');
    await userEvent.tab();
    expect(await screen.findByText(/Only @uce.edu.ec/)).toBeInTheDocument();
    expect(createButton()).toBeDisabled();
  });

  it('rejects a short password', async () => {
    renderWithQuery(<RegisterForm />);
    await fill('ana@uce.edu.ec', 'short');
    await userEvent.tab();
    expect(await screen.findByText('Password must contain at least 8 characters.')).toBeInTheDocument();
  });

  it('sends only the fields the API stores and opens a session', async () => {
    vi.mocked(registerRequest).mockResolvedValue({
      email: 'ana@uce.edu.ec',
      fullName: 'Ana Perez',
      message: 'Registration successful',
      token: '22222222-2222-2222-2222-222222222222.999.sig'
    });
    renderWithQuery(<RegisterForm />);
    await fill('ana@uce.edu.ec', 'Password123');
    await waitFor(() => expect(createButton()).toBeEnabled());
    await userEvent.click(createButton());
    await waitFor(() =>
      expect(registerRequest).toHaveBeenCalledWith({
        email: 'ana@uce.edu.ec',
        password: 'Password123',
        fullName: 'Ana Perez'
      })
    );
    await waitFor(() => expect(useAuthStore.getState().user?.fullName).toBe('Ana Perez'));
  });

  it('shows the loading state while the account is created', async () => {
    vi.mocked(registerRequest).mockReturnValue(new Promise(() => undefined));
    renderWithQuery(<RegisterForm />);
    await fill('ana@uce.edu.ec', 'Password123');
    await waitFor(() => expect(createButton()).toBeEnabled());
    await userEvent.click(createButton());
    expect(await screen.findByRole('button', { name: 'Creating account...' })).toBeDisabled();
  });
});
