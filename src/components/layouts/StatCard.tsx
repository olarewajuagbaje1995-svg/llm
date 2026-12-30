import * as React from 'react'
import { cn } from '@/lib/utils'

export interface StatCardProps {
  label: string
  value: React.ReactNode
  caption?: string
  icon?: React.ReactNode
  variant?: 'default' | 'accent' | 'outline'
  className?: string
}

export function StatCard({
  label,
  value,
  caption,
  icon,
  variant = 'default',
  className,
}: StatCardProps) {
  const variants: Record<string, string> = {
    default: 'border border-slate-200 bg-white',
    accent: 'border border-t-2 border-t-warm-500 bg-white',
    outline: 'border-2 border-dashed border-slate-200 bg-slate-50/50',
  }

  return (
    <div
      className={cn(
        'rounded-xl p-6 flex items-start justify-between gap-3',
        variants[variant],
        className
      )}
    >
      <div className="flex flex-col gap-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-warm-600">
          {label}
        </p>
        <p className="mt-1 text-3xl font-semibold tabular-nums text-navy-900 leading-none">
          {value}
        </p>
        {caption && (
          <p className="mt-1 text-xs text-slate-500 leading-none">{caption}</p>
        )}
      </div>
      {icon && (
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-navy-900',
            variant === 'accent' && 'border-warm-500 bg-warm-50/30 text-warm-700',
          )}
        >
          {icon}
        </div>
      )}
    </div>
  )
}
