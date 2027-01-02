import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { renderWithQuery } from '../test/renderWithQuery';
import { StorageUpgradeModal } from './StorageUpgradeModal';
import * as paymentsApi from '../services/paymentsApi';

vi.mock('../services/paymentsApi', () => ({
  createCheckoutSession: vi.fn(),
  getCheckoutSessionStatus: vi.fn(),
  getPaymentReceipt: vi.fn(),
  refundPaymentReceipt: vi.fn()
}));

describe('StorageUpgradeModal (CENT-238)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('validates plan selection with Zod and completes checkout to receipt view', async () => {
    vi.mocked(paymentsApi.createCheckoutSession).mockResolvedValueOnce({
      sessionId: '11111111-1111-1111-1111-111111111111',
      status: 'PENDING',
      checkoutUrl: 'https://checkout.stripe.com/pay/cs_test_123',
      amount: '4.99',
      currency: 'USD',
      receiptId: null
    });
    vi.mocked(paymentsApi.getCheckoutSessionStatus).mockResolvedValueOnce({
      sessionId: '11111111-1111-1111-1111-111111111111',
      status: 'PAID',
      checkoutUrl: null,
      amount: '4.99',
      currency: 'USD',
      receiptId: '22222222-2222-2222-2222-222222222222'
    });
    vi.mocked(paymentsApi.getPaymentReceipt).mockResolvedValueOnce({
      receiptId: '22222222-2222-2222-2222-222222222222',
      number: 'CENT-22222222',
      status: 'PAID',
      planId: 'PRO_MONTHLY',
      amount: '4.99',
      currency: 'USD',
      provider: 'stripe',
      providerReference: 'pi_test_999',
      customerEmail: 'student@uce.edu.ec',
      issuedAt: '2026-12-28T18:00:00Z',
      refundedAt: null
    });

    renderWithQuery(<StorageUpgradeModal isOpen onClose={() => {}} />);

    fireEvent.click(screen.getByText('Free Student'));
    fireEvent.click(screen.getByRole('button', { name: /Continue to Checkout/i }));
    expect(
      screen.getByText('Select a valid paid plan to proceed to checkout.')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText('Pro Scholar'));
    fireEvent.click(screen.getByRole('button', { name: /Continue to Checkout/i }));

    await waitFor(() => {
      expect(screen.getByText('Checkout Session Created')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Confirm & Fetch Receipt/i }));

    await waitFor(() => {
      expect(screen.getByText('Payment Confirmed')).toBeInTheDocument();
      expect(screen.getByText('CENT-22222222')).toBeInTheDocument();
    });
  });
});
