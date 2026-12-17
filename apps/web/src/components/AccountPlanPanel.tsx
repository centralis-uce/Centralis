import React from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useUiStore } from '../store/useUiStore';
import { StorageQuotaBar } from './StorageQuotaBar';

interface AccountPlanPanelProps {
  onOpenCheckout: () => void;
}

/**
 * Account & Subscription card matching Figma WEB-07 & MÓVIL-07.
 */
export const AccountPlanPanel: React.FC<AccountPlanPanelProps> = ({ onOpenCheckout }) => {
  const user = useAuthStore((state) => state.user);
  const plan = useAuthStore((state) => state.plan);
  const logout = useAuthStore((state) => state.logout);
  const setActiveView = useUiStore((state) => state.setActiveView);

  return (
    <div className="max-w-md mx-auto bg-white border border-stone rounded-xl p-6 space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-textMain">Account &amp; Plan</h2>
        <p className="text-xs text-muted mt-0.5">{user?.email || 'student@uce.edu.ec'}</p>
      </div>
      <StorageQuotaBar onOpenUpgrade={onOpenCheckout} />
      <div className="pt-1 space-y-1">
        <p className="text-sm font-semibold text-textMain">
          {plan === 'PRO' ? 'Centralis Pro Scholar' : 'Centralis Study'}
        </p>
        <p className="text-2xl font-bold text-textMain">
          {plan === 'PRO' ? 'Active ($4.99 / mo)' : '$4.99 / month'}
        </p>
        <p className="text-xs text-muted">
          Study your PDFs with grounded AI citations and unlimited quizzes.
        </p>
      </div>
      <div className="space-y-2 pt-2">
        {plan === 'FREE' && (
          <button
            type="button"
            onClick={onOpenCheckout}
            className="w-full py-2.5 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold transition"
          >
            Pay with Card / PayPal Sandbox
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            logout();
            setActiveView('auth');
          }}
          className="w-full py-2.5 rounded-lg border border-stone text-xs font-semibold text-textMain hover:bg-paper transition"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
};
