import React from 'react';

/**
 * Institutional footer styled with Paper background and Stone border.
 */
export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-stone py-5 px-6 text-center text-xs text-muted">
      <p>
        Centralis Academic Platform &copy; 2026 — Faculty of Engineering and Applied Sciences (FICA - UCE)
      </p>
    </footer>
  );
};
