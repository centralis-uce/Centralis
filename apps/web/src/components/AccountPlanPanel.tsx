import React from 'react';
import { PLAN_CATALOG } from '../data/paymentSchema';
import { useAuthStore } from '../store/useAuthStore';
import { useUiStore } from '../store/useUiStore';
import { StorageQuotaBar } from './StorageQuotaBar';

interface AccountPlanPanelProps {
  onOpenCheckout: () => void;
}

/**
 * Account, Plan Comparison & Subscription card matching Figma WEB-07 & MÓVIL-07.
 */
export const AccountPlanPanel: React.FC<AccountPlanPanelProps> = ({ onOpenCheckout }) => {
  const user = useAuthStore((state) => state.user);
  const plan = useAuthStore((state) => state.plan);
  const logout = useAuthStore((state) => state.logout);
  const setActiveView = useUiStore((state) => state.setActiveView);

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="bg-white border border-stone rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-textMain">Account &amp; Plan</h2>
            <p className="text-xs text-muted mt-0.5">{user?.email || 'student@uce.edu.ec'}</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-terracottaSoft text-terracotta text-xs font-semibold">
            {plan === 'PRO' ? 'Pro Scholar Active' : 'Free Student'}
          </span>
        </div>

        <StorageQuotaBar onOpenUpgrade={onOpenCheckout} />

        <div className="grid sm:grid-cols-2 gap-3 pt-1">
          {PLAN_CATALOG.map((item) => {
            const isCurrent =
              (item.id === 'FREE' && plan === 'FREE') ||
              (item.id === 'PRO_MONTHLY' && plan === 'PRO');
            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 space-y-2 ${
                  item.recommended ? 'bg-terracottaSoft/50 border-terracotta' : 'bg-paper border-stone'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-textMain">{item.name}</span>
                  {isCurrent && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-stone text-textMain">
                      Current
                    </span>
                  )}
                </div>
                <p className="text-lg font-bold text-textMain">{item.priceLabel}</p>
                <p className="text-[11px] font-medium text-muted">{item.quotaLabel}</p>
                <ul className="space-y-1 text-[11px] text-textMain list-disc pl-4">
                  {item.features.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {plan === 'FREE' && (
            <button
              type="button"
              onClick={onOpenCheckout}
              className="flex-1 min-w-[180px] py-2.5 px-4 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold transition"
            >
              Upgrade to Pro ($4.99 Sandbox)
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              logout();
              setActiveView('auth');
            }}
            className="py-2.5 px-4 rounded-lg border border-stone text-xs font-semibold text-textMain hover:bg-paper transition"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};
