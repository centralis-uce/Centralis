import { beforeEach, describe, expect, it } from 'vitest';
import { useFilterStore } from './useFilterStore';

describe('useFilterStore', () => {
  beforeEach(() => {
    useFilterStore.getState().resetFilters();
  });

  it('starts without filters', () => {
    expect(useFilterStore.getState().query).toBe('');
    expect(useFilterStore.getState().courseFilter).toBe('ALL');
  });

  it('stores and resets the filters', () => {
    useFilterStore.getState().setQuery('architecture');
    useFilterStore.getState().setCourseFilter('ISW-702');
    expect(useFilterStore.getState().query).toBe('architecture');
    expect(useFilterStore.getState().courseFilter).toBe('ISW-702');

    useFilterStore.getState().resetFilters();
    expect(useFilterStore.getState().courseFilter).toBe('ALL');
  });
});
