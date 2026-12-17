import React, { useState } from 'react';
import { STORAGE_PLANS } from '../data/plans';
import { useAuthStore } from '../store/useAuthStore';

interface StorageUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
}

/**
 * Simulated PayPal / Stripe checkout matching Figma PAGO-WEB-01 & PAGO-WEB-04
 * with 3-step indicator, method radio cards, order summary, and confirmation.
 */
export const StorageUpgradeModal: React.FC<StorageUpgradeModalProps> = ({
  isOpen,
  onClose,
  reason
}) => {
  const upgradeToPro = useAuthStore((state) => state.upgradeToPro);
  const [method, setMethod] = useState<'card' | 'paypal'>('card');
  const [confirmed, setConfirmed] = useState(false);

  if (!isOpen) {
    return null;
  }

  const handleCheckout = () => {
    upgradeToPro();
    setConfirmed(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/70 flex items-center justify-center p-4">
      <div className="bg-paper rounded-xl border border-stone max-w-2xl w-full p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-stone pb-3">
          <span className="text-xs font-semibold text-muted">Secure Checkout · Step {confirmed ? 3 : 2} of 3</span>
          <button type="button" onClick={() => { setConfirmed(false); onClose(); }} className="text-sm text-muted">
            &#10005;
          </button>
        </div>

        {confirmed ? (
          <div className="text-center py-4 space-y-3">
            <span className="inline-flex w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 items-center justify-center font-bold">
              &#10003;
            </span>
            <h2 className="text-lg font-semibold text-textMain">Payment Confirmed</h2>
            <p className="text-xs text-muted">Order CEN-000123 · {STORAGE_PLANS.PRO.label} (${STORAGE_PLANS.PRO.priceUsd})</p>
            <button type="button" onClick={() => { setConfirmed(false); onClose(); }} className="px-5 py-2 rounded-lg bg-terracotta text-white text-xs font-semibold">
              Go to Library
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-5 gap-5">
            <div className="md:col-span-3 space-y-3">
              {reason && <p className="text-xs text-red-600 font-medium">{reason}</p>}
              {([
                { id: 'card', label: 'Credit or Debit Card (Stripe Sandbox)' },
                { id: 'paypal', label: 'PayPal Sandbox' }
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMethod(opt.id)}
                  className={`w-full text-left p-3 rounded-lg border text-xs font-semibold transition ${
                    method === opt.id ? 'bg-terracottaSoft border-terracotta text-terracotta' : 'bg-white border-stone text-textMain'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
              <button type="button" onClick={handleCheckout} className="w-full py-2.5 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold">
                Pay ${STORAGE_PLANS.PRO.priceUsd}
              </button>
            </div>
            <div className="md:col-span-2 bg-white border border-stone rounded-xl p-4 h-fit text-xs space-y-2">
              <p className="font-semibold text-textMain">Order Summary</p>
              <p className="text-muted">{STORAGE_PLANS.PRO.label} (2 GB)</p>
              <div className="border-t border-stone pt-2 flex justify-between font-bold text-textMain">
                <span>Total today</span>
                <span>${STORAGE_PLANS.PRO.priceUsd}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
