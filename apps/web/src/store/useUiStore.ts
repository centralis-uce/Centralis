import { create } from 'zustand';

export type RepositoryMode = 'PERSONAL' | 'FACULTY';
export type AppView = 'landing' | 'auth' | 'workspace';
export type WorkspaceTab = 'library' | 'chat' | 'quizzes' | 'upload' | 'status' | 'account';

interface UiState {
  activeView: AppView;
  workspaceTab: WorkspaceTab;
  repositoryMode: RepositoryMode;
  setActiveView: (view: AppView) => void;
  setWorkspaceTab: (tab: WorkspaceTab) => void;
  setRepositoryMode: (mode: RepositoryMode) => void;
}

/**
 * Global UI navigation and workspace tab store.
 * Replaces react-router-dom and keeps root App.tsx completely stateless.
 */
export const useUiStore = create<UiState>((set) => ({
  activeView: 'auth',
  workspaceTab: 'library',
  repositoryMode: 'PERSONAL',
  setActiveView: (activeView) => set({ activeView }),
  setWorkspaceTab: (workspaceTab) => set({ workspaceTab }),
  setRepositoryMode: (repositoryMode) => set({ repositoryMode })
}));
