import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './Button'

export interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  siblingCount?: number
  boundaries?: number
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  siblingCount = 1,
}: PaginationProps) {
  const pageCount = Math.ceil(total / pageSize)
  if (pageCount <= 1) return null

  const startPage = Math.max(1, page - siblingCount)
  const endPage = Math.min(pageCount, page + siblingCount)
  const canPrev = page > 1
  const canNext = page < pageCount

  return (
    <nav className="flex items-center justify-between">
      <p className="text-xs text-slate-500">
        Showing <strong>{Math.min(total, (page - 1) * pageSize + 1)}</strong>{' '}
        to{' '}
        <strong>{Math.min(total, page * pageSize)}</strong> of{' '}
        <strong>{total}</strong> results
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          disabled={!canPrev}
          onClick={() => !canPrev || onPageChange(page - 1)}
          aria-label="Previous page"
          leftIcon={<ChevronLeft className="h-4 w-4" />}
        >
          Previous
        </Button>
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => {
          const show =
            p === 1 ||
            p === pageCount ||
            (p >= startPage && p <= endPage)
          if (!show) {
            return <span key="gap" className="px-2 text-slate-400">…</span>
          }
          return (
            <Button
              key={p}
              variant={page === p ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => onPageChange(p)}
              aria-label={`Page ${p}`}
              aria-current={page === p ? 'page' : undefined}
            >
              {p}
            </Button>
          )
        })}
        <Button
          variant="ghost"
          size="sm"
          disabled={!canNext}
          onClick={() => !canNext || onPageChange(page + 1)}
          aria-label="Next page"
          rightIcon={<ChevronRight className="h-4 w-4" />}
        >
          Next
        </Button>
      </div>
    </nav>
  )
}
