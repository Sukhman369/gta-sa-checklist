import { useEffect, useRef } from 'react';
import { ChevronsDownUp, ChevronsUpDown, Search, User, X } from 'lucide-react';
import type { ChapterId, ChapterStats } from '../types/mission';

export type StatusFilter = 'all' | 'remaining' | 'completed';

export interface GiverOption {
  name: string;
  count: number;
}

interface FilterBarProps {
  searchQuery: string;
  statusFilter: StatusFilter;
  storyOnly: boolean;
  giverFilter: string;
  givers: GiverOption[];
  byChapter: ChapterStats[];
  visibleCount: number;
  totalCount: number;
  allExpanded: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (status: StatusFilter) => void;
  onStoryOnlyToggle: () => void;
  onGiverChange: (giver: string) => void;
  onJumpToChapter: (chapterId: ChapterId) => void;
  onToggleExpandAll: () => void;
}

const STATUS_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'remaining', label: 'Remaining' },
  { value: 'completed', label: 'Completed' },
];

export function FilterBar({
  searchQuery,
  statusFilter,
  storyOnly,
  giverFilter,
  givers,
  byChapter,
  visibleCount,
  totalCount,
  allExpanded,
  onSearchChange,
  onStatusChange,
  onStoryOnlyToggle,
  onGiverChange,
  onJumpToChapter,
  onToggleExpandAll,
}: FilterBarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface/65 p-4">
      {/* Row 1: Search + Status Pills + Story Only + Expand/Collapse */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search mission, giver, or keyword… (press /)"
            aria-label="Search missions"
            className="w-full rounded-xl border border-border bg-bg/70 py-2 pl-9 pr-9 text-sm text-ink placeholder:text-muted/70 outline-none transition focus:border-grove/60 focus:ring-2 focus:ring-grove/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-muted transition hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status segmented control */}
          <div className="inline-flex rounded-xl border border-border bg-bg/70 p-0.5">
            {STATUS_OPTIONS.map((option) => {
              const active = statusFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onStatusChange(option.value)}
                  className={[
                    'rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer',
                    active
                      ? 'bg-grove text-bg shadow-sm'
                      : 'text-muted hover:text-ink',
                  ].join(' ')}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {/* Story Only toggle */}
          <button
            type="button"
            onClick={onStoryOnlyToggle}
            aria-pressed={storyOnly}
            className={[
              'rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer',
              storyOnly
                ? 'border-grove/50 bg-grove/15 text-grove-bright'
                : 'border-border bg-bg/70 text-muted hover:text-ink',
            ].join(' ')}
          >
            Story Only
          </button>

          {/* Mission Provider dropdown */}
          <div className="relative inline-flex items-center">
            <User
              className={[
                'pointer-events-none absolute left-2.5 h-3.5 w-3.5',
                giverFilter !== 'all' ? 'text-grove-bright' : 'text-muted',
              ].join(' ')}
            />
            <select
              value={giverFilter}
              onChange={(e) => onGiverChange(e.target.value)}
              aria-label="Filter by mission provider"
              className={[
                'appearance-none rounded-xl border py-1.5 pl-8 pr-7 text-xs font-semibold outline-none transition cursor-pointer',
                giverFilter !== 'all'
                  ? 'border-grove/50 bg-grove/15 text-grove-bright'
                  : 'border-border bg-bg/70 text-muted hover:text-ink',
              ].join(' ')}
            >
              <option value="all" className="bg-surface text-ink">
                All Providers ({givers.length})
              </option>
              {givers.map((g) => (
                <option key={g.name} value={g.name} className="bg-surface text-ink">
                  {g.name} ({g.count})
                </option>
              ))}
            </select>
            {giverFilter !== 'all' && (
              <button
                type="button"
                onClick={() => onGiverChange('all')}
                aria-label="Clear provider filter"
                className="absolute right-2 rounded p-0.5 text-grove-bright transition hover:text-ink cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Expand / Collapse All */}
          <button
            type="button"
            onClick={onToggleExpandAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg/70 px-2.5 py-1.5 text-xs font-medium text-muted transition hover:border-border/90 hover:text-ink cursor-pointer"
            title={allExpanded ? 'Collapse all chapters' : 'Expand all chapters'}
          >
            {allExpanded ? (
              <>
                <ChevronsDownUp className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Collapse</span>
              </>
            ) : (
              <>
                <ChevronsUpDown className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Expand</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Row 2: Chapter Jump Pills + Result Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {byChapter.map((stat) => (
            <button
              key={stat.chapter.id}
              type="button"
              onClick={() => onJumpToChapter(stat.chapter.id)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-bg/60 px-2.5 py-1 text-[11px] font-medium text-muted transition hover:border-grove/40 hover:text-ink cursor-pointer"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: stat.chapter.accent }}
                className="h-2 w-2 rounded-full"
              />
              <span>{stat.chapter.name}</span>
              <span className="font-mono text-[10px] tabular-nums opacity-75">
                {stat.completed}/{stat.total}
              </span>
            </button>
          ))}
        </div>

        <span className="text-[11px] font-medium tabular-nums text-muted">
          Showing <strong className="text-ink">{visibleCount}</strong> of {totalCount}
        </span>
      </div>
    </div>
  );
}
