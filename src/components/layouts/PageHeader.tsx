import * as React from 'react'
import { cn } from '@/lib/utils'

export interface PageHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('space-y-1', className)}>
      {eyebrow && (
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-warm-600">
          {eyebrow}
        </p>
      )}
      <h1 className="mt-0.5 text-[28px] font-semibold leading-tight tracking-[-0.03em] text-navy-900 sm:text-3xl">
        {title}
      </h1>
      {description && (
        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-[15px]">
          {description}
        </p>
      )}
      {actions && (
        <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-0">{actions}</div>
      )}
    </header>
  )
}
