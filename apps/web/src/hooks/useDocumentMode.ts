import { useUiStore, RepositoryMode } from '../store/useUiStore';

/**
 * Custom hook exposing active repository mode and setter.
 * @returns Current repository mode and mode switcher callback.
 */
export function useDocumentMode(): {
  mode: RepositoryMode;
  setMode: (mode: RepositoryMode) => void;
} {
  const mode = useUiStore((state) => state.repositoryMode);
  const setMode = useUiStore((state) => state.setRepositoryMode);
  return { mode, setMode };
}
