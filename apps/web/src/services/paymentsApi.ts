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
