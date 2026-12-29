import React from 'react';
import { useCheckoutFlow } from '../hooks/useCheckoutFlow';
import type { PaymentReceiptResponse } from '../services/paymentsApi';
import { CheckoutStepForm } from './CheckoutStepForm';
import { CheckoutStepStatus } from './CheckoutStepStatus';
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
  const flow = useCheckoutFlow(onReceiptIssued);

  if (!isOpen) return null;

  const handleClose = () => {
    flow.reset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/70 flex items-center justify-center p-4">
      <div className="bg-paper rounded-xl border border-stone max-w-2xl w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-stone pb-3">
          <span className="text-xs font-semibold text-muted">
            Secure Checkout · Step {flow.step} of 3
          </span>
          <button
            type="button"
            aria-label="Close checkout modal"
            onClick={handleClose}
            className="text-sm text-muted hover:text-textMain"
          >
            &#10005;
          </button>
        </div>

        {flow.step === 3 && (
          <div className="space-y-4">
            <div className="text-center space-y-2">
              <span className="inline-flex w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 items-center justify-center font-bold">
                &#10003;
              </span>
              <h2 className="text-lg font-semibold text-textMain">Payment Confirmed</h2>
              <p className="text-xs text-muted">Your Centralis Pro Scholar plan is now active.</p>
            </div>
            {flow.activeReceipt ? (
              <PaymentReceiptCard
                receipt={flow.activeReceipt}
                isRefunding={flow.refundMutation.isPending}
                onRefund={
                  flow.activeReceipt.receiptId !== 'local-sandbox-receipt'
                    ? () => flow.refundMutation.mutate(flow.activeReceipt!.receiptId)
                    : undefined
                }
              />
            ) : (
              <p className="text-xs text-center text-muted">Loading receipt details...</p>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold transition"
              >
                Go to Workspace
              </button>
            </div>
          </div>
        )}

        {flow.step === 2 && flow.session && (
          <CheckoutStepStatus
            session={flow.session}
            isPending={flow.statusMutation.isPending}
            error={flow.statusMutation.error}
            onConfirm={() => flow.statusMutation.mutate(flow.session!.sessionId)}
          />
        )}

        {flow.step === 1 && (
          <CheckoutStepForm
            reason={reason}
            selectedPlan={flow.selectedPlan}
            method={flow.method}
            validationError={flow.validationError}
            isPending={flow.checkoutMutation.isPending}
            error={flow.checkoutMutation.error}
            onSelectPlan={(id) => {
              flow.setSelectedPlan(id);
              flow.setValidationError(null);
            }}
            onSelectMethod={(m) => {
              flow.setMethod(m);
              flow.setValidationError(null);
            }}
            onStartCheckout={flow.startCheckout}
            onLocalSandbox={flow.confirmLocalSandbox}
          />
        )}
      </div>
    </div>
  );
};
