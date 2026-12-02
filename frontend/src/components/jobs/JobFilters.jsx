/**
 * Search box, status filter pills and sort dropdown above the applications list.
 * This component only displays the controls – the parent page owns the values
 * ("controlled components") and decides what to do when they change.
 */
import { Search, X } from 'lucide-react';
import { JOB_STATUSES, SORT_OPTIONS, STATUS_STYLES } from '../../constants/jobOptions';
import { inputClassName } from '../ui/FormField';

const ALL = '';

export default function JobFilters({ search, status, sort, onSearchChange, onStatusChange, onSortChange }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by company or job title..."
            aria-label="Search by company or job title"
            maxLength={100}
            className={`${inputClassName(false)} pr-9 pl-9`}
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <select
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
          aria-label="Sort by application date"
          className={`${inputClassName(false)} sm:w-48`}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter by status">
        {[ALL, ...JOB_STATUSES].map((value) => {
          const isActive = status === value;
          return (
            <button
              key={value || 'all'}
              type="button"
              onClick={() => onStatusChange(value)}
              aria-pressed={isActive}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 ring-inset hover:bg-slate-50'
              }`}
            >
              {value && (
                <span className={`size-2 rounded-full ${STATUS_STYLES[value].dot}`} aria-hidden="true" />
              )}
              {value || 'All'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
