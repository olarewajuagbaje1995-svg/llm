import * as React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | 'default'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'error'
    | 'info'
    | 'outline'
  children?: React.ReactNode
}

export function Badge({
  className,
  variant = 'default',
  children,
  ...props
}: BadgeProps) {
    const variants = {
      default: 'bg-slate-100 text-slate-900 border-slate-200',
      secondary: 'bg-slate-200 text-slate-900',
      success: 'bg-successLight text-success border-success/20',
      warning: 'bg-warningLight text-warning border-warning/20',
      error: 'bg-errorLight text-error border-error/20',
      info: 'bg-infoLight text-info border-info/20',
      outline: 'border-slate-300 text-slate-600 bg-transparent',
    }
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-tighter transition-colors',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'error'
  title?: string
  children?: React.ReactNode
  onDismiss?: () => void
}

export function Alert({
  className,
  variant = 'info',
  title,
  children,
  onDismiss,
  ...props
}: AlertProps) {
  const variants = {
    info: 'bg-infoLight border-info/20 text-info-dark text-info',
    success: 'bg-successLight border-success/20 text-success-dark text-success',
    warning: 'bg-warningLight border-warning/20 text-warning-dark text-warning',
    error: 'bg-errorLight border-error/20 text-error-dark text-error',
  }
  const icons = {
    info: <svg className="h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" /></svg>,
    success: <svg className="h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" /></svg>,
    warning: <svg className="h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0v-2a1 1 0 011-1h4a1 1 0 110 2v2z" clip-rule="evenodd" /></svg>,
    error: <svg className="h-5 w-5 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 11l-1.293 1.293a1 1 0 101.414 1.414L10 12.414l1.293 1.293a1 1 0 001.414-1.414L11.414 11l1.293-1.293a1 1 0 00-1.414-1.414L10 9.586l-1.293-1.293a1 1 0 00-1.414 1.414L10 10.414z" clip-rule="evenodd" /></svg>,
  }
  const textColors = {
    info: 'text-info',
    success: 'text-success',
    warning: 'text-warning',
    error: 'text-error',
  }
  return (
    <div
      className={cn(
        'rounded-md border p-4 flex items-start gap-3',
        variants[variant],
        className
      )}
      role="alert"
      {...props}
    >
      {icons[variant]}
      <div className="text-sm leading-none">
        {title && <h3 className={cn('font-medium text-slate-900', textColors[variant])}>{title}</h3>}
        {children && <p className="text-slate-600">{children}</p>}
      </div>
      {onDismiss && (
        <Button variant="ghost" size="sm" onClick={onDismiss} aria-label="Dismiss alert">
          <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </Button>
      )}
    </div>
  )
}
