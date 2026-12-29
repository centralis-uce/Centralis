import React from 'react';
import { PLAN_CATALOG, type PlanOption } from '../data/paymentSchema';
import { getErrorMessage } from '../services/apiError';

interface CheckoutStepFormProps {
  reason?: string;
  selectedPlan: PlanOption['id'];
  method: 'stripe' | 'paypal';
  validationError: string | null;
  isPending: boolean;
  error: unknown;
  onSelectPlan: (id: PlanOption['id']) => void;
  onSelectMethod: (method: 'stripe' | 'paypal') => void;
  onStartCheckout: () => void;
  onLocalSandbox: () => void;
}

const PROVIDERS = [
  { id: 'stripe' as const, label: 'Credit or Debit Card (Stripe Sandbox)' },
  { id: 'paypal' as const, label: 'PayPal Sandbox (Preview)' }
];

export const CheckoutStepForm: React.FC<CheckoutStepFormProps> = ({
  reason,
  selectedPlan,
  method,
  validationError,
  isPending,
  error,
  onSelectPlan,
  onSelectMethod,
  onStartCheckout,
  onLocalSandbox
}) => (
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
              onClick={() => onSelectPlan(plan.id)}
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
        {PROVIDERS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelectMethod(opt.id)}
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

      {validationError && <p className="text-xs text-red-600 font-medium">{validationError}</p>}
      {Boolean(error) && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-2">
          <p className="text-xs text-amber-900 font-medium">{getErrorMessage(error)}</p>
          <button
            type="button"
            onClick={onLocalSandbox}
            className="px-3 py-1.5 rounded-lg bg-ink text-white text-[11px] font-semibold"
          >
            Use Local Sandbox Preview
          </button>
        </div>
      )}

      <button
        type="button"
        disabled={isPending}
        onClick={onStartCheckout}
        className="w-full py-2.5 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold disabled:opacity-60 transition"
      >
        {isPending ? 'Creating Checkout...' : 'Continue to Checkout ($4.99)'}
      </button>
    </div>

    <div className="md:col-span-2 bg-white border border-stone rounded-xl p-4 h-fit text-xs space-y-2">
      <p className="font-semibold text-textMain">Order Summary</p>
      <p className="text-muted">Pro Scholar (2 GB · PRO_MONTHLY)</p>
      <div className="border-t border-stone pt-2 flex justify-between font-bold text-textMain">
        <span>Total today</span>
        <span>$4.99 USD</span>
      </div>
    </div>
  </div>
);
