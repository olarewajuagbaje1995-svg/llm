import * as React from 'react'
import { cn } from '@/lib/utils'

export interface SectionHeadingProps {
  label?: string
  title: string
  description?: string
  actions?: React.ReactNode
  className?: string
}

export function SectionHeading({
  label,
  title,
  description,
  actions,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4', className)}>
      <div className="flex flex-col gap-1">
        {label && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-warm-600">
            {label}
          </p>
        )}
        <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-navy-900">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-slate-600 leading-relaxed">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  )
}
