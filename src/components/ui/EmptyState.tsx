import * as React from 'react'
import { cn } from '@/lib/utils'
import { BookOpen, Briefcase, Users } from 'lucide-react'

export interface EmptyStateProps {
  title: string
  description?: string
  action?: React.ReactNode
  icon?: React.ReactNode
  className?: string
}

const defaultIcons: Record<string, React.ReactNode> = {
  general: <BookOpen className="h-10 w-10 shrink-0 text-slate-400" />,
  programme: <Briefcase className="h-10 w-10 shrink-0 text-slate-400" />,
  people: <Users className="h-10 w-10 shrink-0 text-slate-400" />,
}

export function EmptyState({
  title,
  description,
  action,
  icon = defaultIcons.general,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 px-6 text-center',
        className
      )}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        {icon}
      </div>
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {description && (
        <p className="max-w-sm text-sm text-slate-500">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
