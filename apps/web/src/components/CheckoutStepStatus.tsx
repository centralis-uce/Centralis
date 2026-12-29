import React from 'react';
import { getErrorMessage } from '../services/apiError';
import type { CheckoutSessionResponse } from '../services/paymentsApi';

interface CheckoutStepStatusProps {
  session: CheckoutSessionResponse;
  isPending: boolean;
  error: unknown;
  onConfirm: () => void;
}

export const CheckoutStepStatus: React.FC<CheckoutStepStatusProps> = ({
  session,
  isPending,
  error,
  onConfirm
}) => (
  <div className="space-y-4">
    <div className="bg-white border border-stone rounded-xl p-4 space-y-2 text-xs">
      <p className="font-semibold text-textMain">Checkout Session Created</p>
      <p className="text-muted">
        Session ID: <code className="text-textMain">{session.sessionId}</code>
      </p>
      <p className="text-muted">
        Amount: <strong className="text-textMain">${session.amount} {session.currency}</strong> ·
        Status: <strong className="text-terracotta">{session.status}</strong>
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
        disabled={isPending}
        onClick={onConfirm}
        className="px-4 py-2 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold disabled:opacity-60 transition"
      >
        {isPending ? 'Verifying...' : 'Confirm & Fetch Receipt'}
      </button>
    </div>

    {Boolean(error) && (
      <p className="text-xs text-red-600 font-medium">{getErrorMessage(error)}</p>
    )}
  </div>
);
