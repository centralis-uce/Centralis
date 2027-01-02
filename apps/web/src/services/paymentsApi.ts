import { apiClient } from './apiClient';

export interface CheckoutSessionResponse {
  sessionId: string;
  status: string;
  checkoutUrl: string | null;
  amount: string;
  currency: string;
  receiptId: string | null;
}

export interface PaymentReceiptResponse {
  receiptId: string;
  number: string;
  status: string;
  planId: string;
  amount: string;
  currency: string;
  provider: string;
  providerReference: string | null;
  customerEmail: string;
  issuedAt: string;
  refundedAt: string | null;
}

export const createCheckoutSession = async (payload: {
  planId: 'PRO_MONTHLY';
  provider: 'stripe' | 'paypal';
}): Promise<CheckoutSessionResponse> => {
  const { data } = await apiClient.post<CheckoutSessionResponse>(
    '/api/payments/checkout-sessions',
    payload
  );
  return data;
};

export const getCheckoutSessionStatus = async (
  sessionId: string
): Promise<CheckoutSessionResponse> => {
  const { data } = await apiClient.get<CheckoutSessionResponse>(
    `/api/payments/checkout-sessions/${sessionId}`
  );
  return data;
};

export const getPaymentReceipt = async (receiptId: string): Promise<PaymentReceiptResponse> => {
  const { data } = await apiClient.get<PaymentReceiptResponse>(
    `/api/payments/receipts/${receiptId}`
  );
  return data;
};

export const refundPaymentReceipt = async (receiptId: string): Promise<PaymentReceiptResponse> => {
  const { data } = await apiClient.post<PaymentReceiptResponse>(
    `/api/payments/receipts/${receiptId}/refund`
  );
  return data;
};

export const downloadReceiptText = (receipt: PaymentReceiptResponse): void => {
  const content = [
    'CENTRALIS - PAYMENT RECEIPT',
    `Receipt Number: ${receipt.number}`,
    `Status: ${receipt.status}`,
    `Plan: ${receipt.planId}`,
    `Amount: $${receipt.amount} ${receipt.currency}`,
    `Provider: ${receipt.provider}`,
    `Reference: ${receipt.providerReference ?? 'N/A'}`,
    `Customer: ${receipt.customerEmail}`,
    `Issued At: ${receipt.issuedAt}`,
    receipt.refundedAt ? `Refunded At: ${receipt.refundedAt}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${receipt.number}.txt`;
  link.click();
  URL.revokeObjectURL(url);
};

export const createSimulatedReceipt = (
  provider: 'stripe' | 'paypal',
  customerEmail: string
): PaymentReceiptResponse => ({
  receiptId: 'local-sandbox-receipt',
  number: 'CENT-SANDBOX1',
  status: 'PAID',
  planId: 'PRO_MONTHLY',
  amount: '4.99',
  currency: 'USD',
  provider,
  providerReference: 'cs_test_local_sandbox',
  customerEmail,
  issuedAt: new Date().toISOString(),
  refundedAt: null
});
