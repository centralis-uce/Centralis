import React from 'react';
import { useUiStore, WorkspaceTab } from '../store/useUiStore';

const topNavItems: Array<{ id: WorkspaceTab; label: string; icon: string }> = [
  { id: 'library', label: 'Library', icon: '📁' },
  { id: 'chat', label: 'AI Chat', icon: '💬' },
  { id: 'quizzes', label: 'Quizzes', icon: '❓' },
  { id: 'upload', label: 'Upload PDF', icon: '⬆' },
  { id: 'status', label: 'Status (Vue)', icon: '🧩' }
];

/**
 * Full-height left sidebar matching Figma WEB-02 & ESCRITORIO-01
 * with warm Terracotta active pills and pinned Account link.
 */
export const Sidebar: React.FC = () => {
  const activeTab = useUiStore((state) => state.workspaceTab);
  const setTab = useUiStore((state) => state.setWorkspaceTab);

  return (
    <aside className="hidden md:flex flex-col justify-between w-56 bg-white border-r border-stone p-3 shrink-0">
      <nav className="flex flex-col gap-1">
        {topNavItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`flex items-center gap-2.5 text-left px-3 py-2 rounded-lg text-sm transition ${
              activeTab === item.id
                ? 'bg-terracottaSoft text-terracotta font-semibold'
                : 'text-textMain hover:bg-paper font-medium'
            }`}
          >
            <span className="text-xs opacity-80">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <button
        type="button"
        onClick={() => setTab('account')}
        className={`flex items-center gap-2.5 text-left px-3 py-2 rounded-lg text-sm transition ${
          activeTab === 'account'
            ? 'bg-terracottaSoft text-terracotta font-semibold'
            : 'text-muted hover:bg-paper font-medium'
        }`}
      >
        <span className="text-xs">👤</span>
        <span>Account</span>
      </button>
    </aside>
  );
};
