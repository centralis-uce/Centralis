import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  checkoutRequestSchema,
  PLAN_CATALOG,
  type PlanOption
} from '../data/paymentSchema';
import {
  createCheckoutSession,
  getCheckoutSessionStatus,
  getPaymentReceipt,
  refundPaymentReceipt,
  type CheckoutSessionResponse,
  type PaymentReceiptResponse
} from '../services/paymentsApi';
import { getErrorMessage } from '../services/apiError';
import { useAuthStore } from '../store/useAuthStore';
import { PaymentReceiptCard } from './PaymentReceiptCard';

interface StorageUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
  onReceiptIssued?: (receipt: PaymentReceiptResponse) => void;
}

/**
 * 3-step Stripe/PayPal Sandbox Checkout modal connected to /api/payments/*
 * with Zod validation, TanStack Query mutations, status polling, and receipt view.
 */
export const StorageUpgradeModal: React.FC<StorageUpgradeModalProps> = ({
  isOpen,
  onClose,
  reason,
  onReceiptIssued
}) => {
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
      if (data.status === 'PAID') {
        upgradeToPro();
      }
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

  if (!isOpen) {
    return null;
  }

  const activeReceipt = fallbackReceipt ?? receiptQuery.data ?? null;
  const step = activeReceipt || session?.status === 'PAID' ? 3 : session ? 2 : 1;

  const resetAndClose = () => {
    setValidationError(null);
    setSession(null);
    setFallbackReceipt(null);
    checkoutMutation.reset();
    statusMutation.reset();
    onClose();
  };

  const handleStartCheckout = () => {
    const parsed = checkoutRequestSchema.safeParse({
      planId: selectedPlan,
      provider: method
    });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Invalid checkout selection.');
      return;
    }
    setValidationError(null);
    checkoutMutation.mutate(parsed.data);
  };

  const handleLocalSandboxConfirm = () => {
    upgradeToPro();
    const simulatedReceipt: PaymentReceiptResponse = {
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
    setFallbackReceipt(simulatedReceipt);
    onReceiptIssued?.(simulatedReceipt);
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/70 flex items-center justify-center p-4">
      <div className="bg-paper rounded-xl border border-stone max-w-2xl w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-stone pb-3">
          <span className="text-xs font-semibold text-muted">
            Secure Checkout · Step {step} of 3
          </span>
          <button
            type="button"
            aria-label="Close checkout modal"
            onClick={resetAndClose}
            className="text-sm text-muted hover:text-textMain"
          >
            &#10005;
          </button>
        </div>

        {step === 3 ? (
          <div className="space-y-4">
            <div className="text-center space-y-2">
              <span className="inline-flex w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 items-center justify-center font-bold">
                &#10003;
              </span>
              <h2 className="text-lg font-semibold text-textMain">Payment Confirmed</h2>
              <p className="text-xs text-muted">
                Your Centralis Pro Scholar plan is now active.
              </p>
            </div>

            {activeReceipt ? (
              <PaymentReceiptCard
                receipt={activeReceipt}
                isRefunding={refundMutation.isPending}
                onRefund={
                  activeReceipt.receiptId !== 'local-sandbox-receipt'
                    ? () => refundMutation.mutate(activeReceipt.receiptId)
                    : undefined
                }
              />
            ) : (
              <p className="text-xs text-center text-muted">Loading receipt details...</p>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-5 py-2 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold transition"
              >
                Go to Workspace
              </button>
            </div>
          </div>
        ) : step === 2 && session ? (
          <div className="space-y-4">
            <div className="bg-white border border-stone rounded-xl p-4 space-y-2 text-xs">
              <p className="font-semibold text-textMain">Checkout Session Created</p>
              <p className="text-muted">
                Session ID: <code className="text-textMain">{session.sessionId}</code>
              </p>
              <p className="text-muted">
                Amount: <strong className="text-textMain">${session.amount} {session.currency}</strong> · Status:{' '}
                <strong className="text-terracotta">{session.status}</strong>
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {session.checkoutUrl && (
                <a
                  href={session.checkoutUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-lg border border-stone bg-white hover:bg-paper text-xs font-semibold text-textMain transition"
                >
                  Open Stripe Sandbox Page
                </a>
              )}
              <button
                type="button"
                disabled={statusMutation.isPending}
                onClick={() => statusMutation.mutate(session.sessionId)}
                className="px-4 py-2 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold disabled:opacity-60 transition"
              >
                {statusMutation.isPending ? 'Verifying...' : 'Confirm & Fetch Receipt'}
              </button>
            </div>

            {statusMutation.isError && (
              <p className="text-xs text-red-600 font-medium">
                {getErrorMessage(statusMutation.error)}
              </p>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-5 gap-5">
            <div className="md:col-span-3 space-y-3">
              {reason && <p className="text-xs text-red-600 font-medium">{reason}</p>}

              <div className="space-y-2">
                <p className="text-xs font-semibold text-textMain">1. Select Plan</p>
                <div className="grid grid-cols-2 gap-2">
                  {PLAN_CATALOG.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => {
                        setSelectedPlan(plan.id);
                        setValidationError(null);
                      }}
                      className={`text-left p-3 rounded-lg border text-xs transition ${
                        selectedPlan === plan.id
                          ? 'bg-terracottaSoft border-terracotta text-terracotta font-semibold'
                          : 'bg-white border-stone text-textMain'
                      }`}
                    >
                      <div className="font-semibold">{plan.name}</div>
                      <div className="text-[11px] opacity-80">{plan.priceLabel}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-textMain">2. Payment Provider</p>
                {(
                  [
                    { id: 'stripe', label: 'Credit or Debit Card (Stripe Sandbox)' },
                    { id: 'paypal', label: 'PayPal Sandbox (Preview)' }
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMethod(opt.id);
                      setValidationError(null);
                    }}
                    className={`w-full text-left p-3 rounded-lg border text-xs font-semibold transition ${
                      method === opt.id
                        ? 'bg-terracottaSoft border-terracotta text-terracotta'
                        : 'bg-white border-stone text-textMain'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {validationError && (
                <p className="text-xs text-red-600 font-medium">{validationError}</p>
              )}
              {checkoutMutation.isError && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-2">
                  <p className="text-xs text-amber-900 font-medium">
                    {getErrorMessage(checkoutMutation.error)}
                  </p>
                  <button
                    type="button"
                    onClick={handleLocalSandboxConfirm}
                    className="px-3 py-1.5 rounded-lg bg-ink text-white text-[11px] font-semibold"
                  >
                    Use Local Sandbox Preview
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={checkoutMutation.isPending}
                onClick={handleStartCheckout}
                className="w-full py-2.5 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold disabled:opacity-60 transition"
              >
                {checkoutMutation.isPending ? 'Creating Checkout...' : 'Continue to Checkout ($4.99)'}
              </button>
            </div>

            <div className="md:col-span-2 bg-white border border-stone rounded-xl p-4 h-fit text-xs space-y-2">
              <p className="font-semibold text-textMain">Order Summary</p>
              <p className="text-muted">Pro Scholar (2 GB · PRO_MONTHLY)</p>
              <ul className="space-y-1 text-[11px] text-muted list-disc pl-4">
                <li>100 MB max PDF size</li>
                <li>Stripe Sandbox receipt</li>
                <li>Instant quota upgrade</li>
              </ul>
              <div className="border-t border-stone pt-2 flex justify-between font-bold text-textMain">
                <span>Total today</span>
                <span>$4.99 USD</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
