import React from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useUiStore } from '../store/useUiStore';
import { CentralisLogo } from './CentralisLogo';

/**
 * Top bar matching Figma WEB-02 / MÓVIL-02:
 * Centralis logo, global search bar, Upload PDF Terracotta CTA, and user avatar.
 */
export const Header: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const activeView = useUiStore((state) => state.activeView);
  const setActiveView = useUiStore((state) => state.setActiveView);
  const setTab = useUiStore((state) => state.setWorkspaceTab);

  return (
    <header className="h-14 bg-white border-b border-stone px-4 sm:px-6 flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={() => setActiveView(user ? 'workspace' : 'landing')}
        className="flex items-center gap-2 shrink-0"
      >
        <CentralisLogo />
        {user && (
          <span className="hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-terracottaSoft text-terracotta">
            @uce.edu.ec
          </span>
        )}
      </button>

      {activeView === 'workspace' && (
        <div className="hidden md:block flex-1 max-w-md">
          <input
            type="text"
            readOnly
            onClick={() => setTab('library')}
            placeholder="Search documents..."
            className="w-full px-3.5 py-1.5 text-xs bg-white border border-stone rounded-lg text-muted cursor-pointer focus:outline-none"
          />
        </div>
      )}

      <div className="flex items-center gap-2.5 shrink-0">
        {user ? (
          <>
            <button
              type="button"
              onClick={() => setTab('upload')}
              className="hidden sm:inline-flex px-3.5 py-1.5 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold transition"
            >
              Upload PDF
            </button>
            <button
              type="button"
              onClick={() => setTab('account')}
              title={user.email}
              className="w-8 h-8 rounded-full bg-terracottaSoft border border-terracotta/30 text-terracotta text-xs font-bold flex items-center justify-center"
            >
              {user.fullName.charAt(0).toUpperCase()}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setActiveView('auth')}
            className="px-3.5 py-1.5 rounded-lg bg-terracotta hover:bg-terracottaDark text-white text-xs font-semibold transition"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
