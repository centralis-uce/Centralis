import React from 'react';
import { STORAGE_PLANS } from '../data/plans';
import { useQuota } from '../hooks/useQuota';
import { useAuthStore } from '../store/useAuthStore';
import { QueryErrorNotice } from './QueryErrorNotice';

const BYTES_PER_MB = 1024 * 1024;
const toMb = (bytes: number): number => Number((bytes / BYTES_PER_MB).toFixed(1));

interface StorageQuotaBarProps {
  onOpenUpgrade: () => void;
}

/**
 * Shows the real storage quota from the API. If the server is unreachable it keeps
 * the last saved numbers and shows a retry notice instead of breaking.
 */
export const StorageQuotaBar: React.FC<StorageQuotaBarProps> = ({ onOpenUpgrade }) => {
  const plan = useAuthStore((state) => state.plan);
  const activePlan = STORAGE_PLANS[plan];
  const { data: quota, isError, refetch } = useQuota();

  const usedMb = quota ? toMb(quota.usedBytes) : 0;
  const limitMb = quota ? toMb(quota.maxBytes) : activePlan.limitMb;
  const percentage = limitMb > 0 ? Math.min(100, Math.round((usedMb / limitMb) * 100)) : 0;

  return (
    <div className="bg-paper border border-stone rounded-xl p-4 space-y-2">
      <QueryErrorNotice isError={isError} hasCachedData={Boolean(quota)} onRetry={() => void refetch()} />
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-textMain">
          Storage Quota ({activePlan.label})
        </span>
        <span className="font-semibold text-muted">
          {usedMb} MB / {limitMb} MB ({percentage}%)
        </span>
      </div>
      <div className="w-full h-2.5 bg-stone/50 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all ${percentage >= 85 ? 'bg-red-600' : 'bg-terracotta'}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {plan === 'FREE' && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onOpenUpgrade}
            className="text-xs font-semibold text-terracotta hover:underline"
          >
            Upgrade to Centralis Pro ($4.99/mo)
          </button>
        </div>
      )}
    </div>
  );
};
