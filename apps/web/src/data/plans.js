/**
 * Single source of truth for Centralis storage plans and pricing.
 * Adjust limits here once backend CENT-48 confirms final production quotas.
 */
export const STORAGE_PLANS = {
  FREE: {
    id: 'FREE',
    label: 'Free Student',
    limitMb: 50,
    maxFileSizeMb: 15,
    priceUsd: 0
  },
  PRO: {
    id: 'PRO',
    label: 'Pro Scholar',
    limitMb: 2048,
    maxFileSizeMb: 100,
    priceUsd: 4.99
  }
};
