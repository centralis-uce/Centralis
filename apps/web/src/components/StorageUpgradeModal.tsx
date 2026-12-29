import React from 'react';
import { useCheckoutFlow } from '../hooks/useCheckoutFlow';
import type { PaymentReceiptResponse } from '../services/paymentsApi';
import { CheckoutStepForm } from './CheckoutStepForm';
import { CheckoutStepStatus } from './CheckoutStepStatus';
import { CheckoutStepSuccess } from './CheckoutStepSuccess';

interface StorageUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
  onReceiptIssued?: (receipt: PaymentReceiptResponse) => void;
}

/** 3-step Stripe/PayPal Sandbox Checkout modal connected to /api/payments/*. */
export const StorageUpgradeModal: React.FC<StorageUpgradeModalProps> = ({
  isOpen, onClose, reason, onReceiptIssued
}) => {
  const flow = useCheckoutFlow(onReceiptIssued);
  if (!isOpen) return null;

  const handleClose = () => { flow.reset(); onClose(); };

  return (
    <div className="fixed inset-0 z-50 bg-ink/70 flex items-center justify-center p-4">
      <div className="bg-paper rounded-xl border border-stone max-w-2xl w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-stone pb-3">
          <span className="text-xs font-semibold text-muted">Secure Checkout · Step {flow.step} of 3</span>
          <button type="button" aria-label="Close checkout modal" onClick={handleClose} className="text-sm text-muted hover:text-textMain">
            &#10005;
          </button>
        </div>

        {flow.step === 3 && (
          <CheckoutStepSuccess
            receipt={flow.activeReceipt}
            isRefunding={flow.refundMutation.isPending}
            onRefund={(id) => flow.refundMutation.mutate(id)}
            onClose={handleClose}
          />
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
            onSelectPlan={(id) => { flow.setSelectedPlan(id); flow.setValidationError(null); }}
            onSelectMethod={(m) => { flow.setMethod(m); flow.setValidationError(null); }}
            onStartCheckout={flow.startCheckout}
            onLocalSandbox={flow.confirmLocalSandbox}
          />
        )}
      </div>
    </div>
  );
};
