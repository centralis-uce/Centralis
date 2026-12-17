import React from 'react';
import { useUiStore, WorkspaceTab } from '../store/useUiStore';

const mobileTabs: Array<{ id: WorkspaceTab; label: string; icon: string }> = [
  { id: 'library', label: 'Library', icon: '📁' },
  { id: 'chat', label: 'AI Chat', icon: '💬' },
  { id: 'quizzes', label: 'Quizzes', icon: '❓' },
  { id: 'account', label: 'Account', icon: '👤' }
];

/**
 * Mobile bottom navigation bar matching Figma MÓVIL-02..07.
 * Visible on viewports < md for native-like mobile and Capacitor UX.
 */
export const MobileNav: React.FC = () => {
  const activeView = useUiStore((state) => state.activeView);
  const activeTab = useUiStore((state) => state.workspaceTab);
  const setActiveView = useUiStore((state) => state.setActiveView);
  const setTab = useUiStore((state) => state.setWorkspaceTab);

  if (activeView !== 'workspace') {
    return null;
  }

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-stone px-2 py-1.5 flex justify-around">
      {mobileTabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => {
            setActiveView('workspace');
            setTab(tab.id);
          }}
          className={`flex flex-col items-center px-3 py-1 rounded-xl text-[11px] font-semibold transition ${
            activeTab === tab.id ? 'bg-terracottaSoft text-terracotta' : 'text-muted'
          }`}
        >
          <span className="text-sm">{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
};
