import React from 'react';

interface CentralisLogoProps {
  lightText?: boolean;
}

/**
 * Official Centralis brand mark combining the Terracotta document icon,
 * Amber knowledge nodes, and Inter SemiBold wordmark.
 */
export const CentralisLogo: React.FC<CentralisLogoProps> = ({ lightText = false }) => {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="24" height="24" rx="6" fill="#B4502A" />
        <circle cx="10" cy="10" r="2.2" fill="#E8A33D" />
        <circle cx="18" cy="14" r="2.2" fill="#E8A33D" />
        <circle cx="10" cy="18" r="2.2" fill="#E8A33D" />
        <path d="M12 10.8L16.2 13.2M16.2 14.8L12 17.2" stroke="#F7F5F0" strokeWidth="1.6" />
      </svg>
      <span
        className={`text-lg font-semibold tracking-tight ${
          lightText ? 'text-paper' : 'text-textMain'
        }`}
      >
        Centralis
      </span>
    </span>
  );
};
