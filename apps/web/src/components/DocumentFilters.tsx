import React, { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { filterSchema, FilterFormData } from '../data/filterSchema';
import { useFilterStore } from '../store/useFilterStore';
import { useUiStore } from '../store/useUiStore';

const COURSES = ['ISW-701', 'ISW-702', 'ISW-703'];

/**
 * Search box, course select and repository tabs. Filters live in Zustand so they
 * survive tab changes. An invalid search (Zod) is ignored and shows every document.
 */
export const DocumentFilters: React.FC = () => {
  const mode = useUiStore((state) => state.repositoryMode);
  const setMode = useUiStore((state) => state.setRepositoryMode);
  const storedQuery = useFilterStore((state) => state.query);
  const courseFilter = useFilterStore((state) => state.courseFilter);
  const setQuery = useFilterStore((state) => state.setQuery);
  const setCourseFilter = useFilterStore((state) => state.setCourseFilter);

  const { register, control, formState: { errors } } = useForm<FilterFormData>({
    resolver: zodResolver(filterSchema),
    mode: 'onChange',
    defaultValues: { query: storedQuery }
  });

  const typedQuery = useWatch({ control, name: 'query' }) || '';
  const message = errors.query?.message;

  useEffect(() => {
    setQuery(message ? '' : typedQuery);
  }, [typedQuery, message, setQuery]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          aria-invalid={!!errors.query}
          placeholder="Search documents..."
          className="px-3.5 py-2 text-xs bg-white border border-stone rounded-lg flex-1 min-w-[180px] focus:outline-none focus:border-terracotta"
          {...register('query')}
        />
        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-white border border-stone rounded-lg text-textMain focus:outline-none"
        >
          <option value="ALL">All courses</option>
          {COURSES.map((course) => (
            <option key={course} value={course}>{course}</option>
          ))}
        </select>
        <div className="inline-flex rounded-lg bg-white border border-stone p-0.5 text-xs">
          {(['PERSONAL', 'FACULTY'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMode(tab)}
              className={`px-3 py-1.5 rounded-md font-semibold ${
                mode === tab ? 'bg-terracottaSoft text-terracotta' : 'text-muted'
              }`}
            >
              {tab === 'PERSONAL' ? 'Personal' : 'Faculty'}
            </button>
          ))}
        </div>
      </div>
      {message && <p role="alert" className="text-xs text-red-600">{message}</p>}
    </>
  );
};
