import { create } from 'zustand';

interface FilterState {
  query: string;
  courseFilter: string;
  setQuery: (query: string) => void;
  setCourseFilter: (courseFilter: string) => void;
  resetFilters: () => void;
}

/** Global search and course filters, so they survive tab changes in the workspace. */
export const useFilterStore = create<FilterState>((set) => ({
  query: '',
  courseFilter: 'ALL',
  setQuery: (query) => set({ query }),
  setCourseFilter: (courseFilter) => set({ courseFilter }),
  resetFilters: () => set({ query: '', courseFilter: 'ALL' })
}));
