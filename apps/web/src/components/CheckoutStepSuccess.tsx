import React from 'react';
import type { PaymentReceiptResponse } from '../services/paymentsApi';
import { PaymentReceiptCard } from './PaymentReceiptCard';

interface CheckoutStepSuccessProps {
  receipt: PaymentReceiptResponse | null;
  isRefunding: boolean;
  onRefund: (receiptId: string) => void;
  onClose: () => void;
}

export const CheckoutStepSuccess: React.FC<CheckoutStepSuccessProps> = ({
  receipt,
  isRefunding,
  onRefund,
  onClose
}) => (
  <div className="space-y-4">
    <div className="text-center space-y-2">
      <span className="inline-flex w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 items-center justify-center font-bold">
        &#10003;
      </span>
      <h2 className="text-lg font-semibold text-textMain">Payment Confirmed</h2>
      <p className="text-xs text-muted">Your Centralis Pro Scholar plan is now active.</p>
    </div>
    {receipt ? (
      <PaymentReceiptCard
        receipt={receipt}
        isRefunding={isRefunding}
        onRefund={receipt.receiptId !== 'local-sandbox-receipt' ? () => onRefund(receipt.receiptId) : undefined}
      />
    ) : (
      <p className="text-xs text-center text-muted">Loading receipt details...</p>
    )}
    <div className="flex justify-end">
      <button
        type="button"
        onClick={onClose}
        className="px-5 py-2 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold transition"
      >
        Go to Workspace
      </button>
    </div>
  </div>
);
