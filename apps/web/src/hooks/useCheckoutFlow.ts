import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { checkoutRequestSchema, type PlanOption } from '../data/paymentSchema';
import {
  createCheckoutSession,
  getCheckoutSessionStatus,
  getPaymentReceipt,
  refundPaymentReceipt,
  type CheckoutSessionResponse,
  type PaymentReceiptResponse
} from '../services/paymentsApi';
import { useAuthStore } from '../store/useAuthStore';

export function useCheckoutFlow(onReceiptIssued?: (receipt: PaymentReceiptResponse) => void) {
  const user = useAuthStore((state) => state.user);
  const upgradeToPro = useAuthStore((state) => state.upgradeToPro);
  const [selectedPlan, setSelectedPlan] = useState<PlanOption['id']>('PRO_MONTHLY');
  const [method, setMethod] = useState<'stripe' | 'paypal'>('stripe');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [session, setSession] = useState<CheckoutSessionResponse | null>(null);
  const [fallbackReceipt, setFallbackReceipt] = useState<PaymentReceiptResponse | null>(null);

  const checkoutMutation = useMutation({
    mutationFn: createCheckoutSession,
    onSuccess: (data) => {
      setValidationError(null);
      setSession(data);
    }
  });

  const statusMutation = useMutation({
    mutationFn: getCheckoutSessionStatus,
    onSuccess: (data) => {
      setSession(data);
      if (data.status === 'PAID') upgradeToPro();
    }
  });

  const receiptQuery = useQuery({
    queryKey: ['payment-receipt', session?.receiptId],
    queryFn: async () => {
      const data = await getPaymentReceipt(session!.receiptId!);
      onReceiptIssued?.(data);
      return data;
    },
    enabled: Boolean(session?.receiptId && session?.status === 'PAID')
  });

  const refundMutation = useMutation({
    mutationFn: refundPaymentReceipt,
    onSuccess: (updated) => {
      setFallbackReceipt(updated);
      onReceiptIssued?.(updated);
    }
  });

  const startCheckout = () => {
    const parsed = checkoutRequestSchema.safeParse({ planId: selectedPlan, provider: method });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Invalid checkout selection.');
      return;
    }
    setValidationError(null);
    checkoutMutation.mutate(parsed.data);
  };

  const confirmLocalSandbox = () => {
    upgradeToPro();
    const simulated: PaymentReceiptResponse = {
      receiptId: 'local-sandbox-receipt',
      number: 'CENT-SANDBOX1',
      status: 'PAID',
      planId: 'PRO_MONTHLY',
      amount: '4.99',
      currency: 'USD',
      provider: method,
      providerReference: 'cs_test_local_sandbox',
      customerEmail: user?.email ?? 'student@uce.edu.ec',
      issuedAt: new Date().toISOString(),
      refundedAt: null
    };
    setFallbackReceipt(simulated);
    onReceiptIssued?.(simulated);
  };

  const reset = () => {
    setValidationError(null);
    setSession(null);
    setFallbackReceipt(null);
    checkoutMutation.reset();
    statusMutation.reset();
  };

  const activeReceipt = fallbackReceipt ?? receiptQuery.data ?? null;
  const step = activeReceipt || session?.status === 'PAID' ? 3 : session ? 2 : 1;

  return {
    selectedPlan,
    setSelectedPlan,
    method,
    setMethod,
    validationError,
    setValidationError,
    session,
    activeReceipt,
    step,
    checkoutMutation,
    statusMutation,
    refundMutation,
    startCheckout,
    confirmLocalSandbox,
    reset
  };
}
