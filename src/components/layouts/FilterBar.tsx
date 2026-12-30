import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

export interface FilterBarProps {
  searchQuery?: string
  onSearchChange?: (value: string) => void
  filters?: { label: string; value: string }[]
  activeFilter?: string
  onFilterChange?: (value: string) => void
  clearFilters?: () => void
  className?: string
}

export function FilterBar({
  searchQuery,
  onSearchChange,
  filters,
  activeFilter,
  onFilterChange,
  clearFilters,
  className,
}: FilterBarProps) {
  return (
    <section
      aria-label="Search and filters"
      className={cn(
        'rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5',
        className
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {filters && filters.length > 0 && (
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter by status"
          >
            {filters.map((filter) => {
              const active = activeFilter === filter.value
              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFilterChange?.(filter.value)}
                  className={cn(
                    'inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-500 focus-visible:ring-offset-2',
                    active
                      ? 'border-navy-900 bg-navy-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900',
                  )}
                >
                  {filter.label}
                </button>
              )
            })}
          </div>
        )}

        <div className="relative block w-full sm:max-w-[300px]">
          <span className="sr-only">Search</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery ?? ''}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search"
            className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-warm-500 focus:bg-white focus:ring-2 focus:ring-warm-500/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange?.('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-500"
            >
              <span className="h-3.5 w-3.5" aria-hidden="true">×</span>
            </button>
          )}
        </div>

        {clearFilters && searchQuery && (
          <Button variant="outline" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>
    </section>
  )
}
