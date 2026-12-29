import * as React from 'react'
import { cn } from '@/lib/utils'
import { MockIndicator } from '@/components/ui/MockIndicator'

export interface PreviewPageProps {
  title: string
  description?: string
  actions?: React.ReactNode
  icon?: React.ReactNode
  breadcrumb?: string
}

export function PreviewPage({
  title,
  description,
  actions,
  icon,
  breadcrumb,
}: PreviewPageProps) {
  return (
    <div className="space-y-6">
      {breadcrumb && (
        <nav className="flex items-center gap-1 text-xs text-slate-500" aria-label="Breadcrumb">
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-medium">{breadcrumb}</span>
        </nav>
      )}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-100 pb-6">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
              {icon}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {title}
            </h1>
            {description && (
              <p className="text-sm text-slate-500">{description}</p>
            )}
          </div>
        </div>
        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>
      <MockIndicator message="Preview mode — content is mock. No backend is connected yet." />
      <div className="text-slate-500 text-sm italic">
        This is a Phase 1 design preview. Real content and behaviour come from
        the connected Supabase backend in later phases.
      </div>
      <div className="border border-slate-200 rounded-xl bg-slate-50 p-6 min-h-[200px]">
        {childrenPlaceholder()}
      </div>
    </div>
  )
}

function childrenPlaceholder() {
  return null
}

export interface PreviewSectionProps {
  title: string
  children?: React.ReactNode
  className?: string
}

export function PreviewSection({ title, children, className }: PreviewSectionProps) {
  return (
    <section className={cn('space-y-4', className)}>
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <div className="border border-slate-200 rounded-lg bg-white p-4 min-h-[120px]">
        {children}
      </div>
    </section>
  )
}
