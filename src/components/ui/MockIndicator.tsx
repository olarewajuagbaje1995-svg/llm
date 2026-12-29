import { cn } from '@/lib/utils'
import { isSupabaseReady } from '@/lib/supabase'
import { Info } from 'lucide-react'

export interface MockIndicatorProps {
  message?: string
  className?: string
  forceShow?: boolean
}

export function MockIndicator({
  message = 'Preview mode — data is mock. No backend is connected yet.',
  className,
  forceShow = false,
}: MockIndicatorProps) {
  if (isSupabaseReady && !forceShow) return null

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-md bg-warningLight border border-warning/20 px-3 py-1.5 text-xs font-medium text-warningDark',
        className
      )}
      role="status"
      aria-live="polite"
    >
      <Info className="h-3.5 w-3.5 shrink-0" />
      {message}
    </div>
  )
}

export interface MockBadgeProps {
  className?: string
  forceShow?: boolean
}

export function MockBadge({ className, forceShow = false }: MockBadgeProps) {
  if (isSupabaseReady && !forceShow) return null

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md bg-warning/10 px-2 py-0.5 text-[10px] font-semibold text-warning uppercase tracking-tighter',
        className
      )}
    >
      MOCK
    </span>
  )
}
