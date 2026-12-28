import React from 'react';
import type { PaymentReceiptResponse } from '../services/paymentsApi';

interface PaymentReceiptCardProps {
  receipt: PaymentReceiptResponse;
  onRefund?: () => void;
  isRefunding?: boolean;
}

/**
 * Displays a Centralis sandbox invoice receipt with download & optional refund actions.
 */
export const PaymentReceiptCard: React.FC<PaymentReceiptCardProps> = ({
  receipt,
  onRefund,
  isRefunding = false
}) => {
  const handleDownload = () => {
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

  return (
    <div className="bg-white border border-stone rounded-xl p-4 space-y-3 text-left">
      <div className="flex items-center justify-between gap-2 border-b border-stone pb-2.5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Invoice Receipt
          </p>
          <p className="text-sm font-bold text-textMain">{receipt.number}</p>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
            receipt.status === 'REFUNDED'
              ? 'bg-amber-100 text-amber-800'
              : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {receipt.status}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        <div>
          <dt className="text-muted">Plan</dt>
          <dd className="font-semibold text-textMain">{receipt.planId}</dd>
        </div>
        <div>
          <dt className="text-muted">Amount</dt>
          <dd className="font-semibold text-textMain">
            ${receipt.amount} {receipt.currency}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Provider</dt>
          <dd className="font-semibold text-textMain capitalize">{receipt.provider}</dd>
        </div>
        <div>
          <dt className="text-muted">Customer</dt>
          <dd className="font-semibold text-textMain truncate">{receipt.customerEmail}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={handleDownload}
          className="px-3 py-1.5 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold transition"
        >
          Download Receipt
        </button>
        {onRefund && receipt.status !== 'REFUNDED' && (
          <button
            type="button"
            disabled={isRefunding}
            onClick={onRefund}
            className="px-3 py-1.5 rounded-lg border border-stone hover:bg-paper text-xs font-semibold text-textMain disabled:opacity-60 transition"
          >
            {isRefunding ? 'Refunding...' : 'Request Sandbox Refund'}
          </button>
        )}
      </div>
    </div>
  );
};
