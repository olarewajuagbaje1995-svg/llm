import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { X } from 'lucide-react'

const DialogPortal = ({ children }: { children: React.ReactNode }) => {
  const el = document.getElementById('__dialog-portal__')
  if (!el) return null
  return createPortal(children, el)
}

export interface DialogProps extends React.HTMLAttributes<HTMLDivElement> {
  open: boolean
  onDismiss: () => void
  title?: string
  children?: React.ReactNode
  description?: string
}

export function Dialog({
  open,
  onDismiss,
  title,
  description,
  children,
  className,
  ...props
}: DialogProps) {
  if (!open) return null
  return (
    <DialogPortal>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        {...props}
      >
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
          onClick={onDismiss}
          aria-hidden="true"
        />
        <div
          className={cn(
            'relative z-10 w-full mx-auto min-w-0',
            'max-w-2xl max-h-[90vh] overflow-y-auto',
            className
          )}
        >
          <div className="relative w-full rounded-xl bg-white shadow-lg ring-1 ring-slate-900/10">
            <div className="flex flex-col gap-1 p-6 md:p-8">
              {title && (
                <div className="pr-8">
                  <h2 className="text-lg font-semibold leading-none tracking-tight text-slate-900">
                    {title}
                  </h2>
                  {description && (
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {description}
                    </p>
                  )}
                </div>
              )}
              <div className="mt-4 sm:mt-5 w-full min-w-0">{children}</div>
              <button
                type="button"
                className="absolute top-4 right-4 rounded-sm opacity-50 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:ring-offset-2 disabled:pointer-events-none"
                onClick={onDismiss}
                aria-label="Close dialog"
              >
                <X className="h-4 w-4 shrink-0" />
                <span className="sr-only">Close dialog</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </DialogPortal>
  )
}

export interface DialogTriggerProps {
  children: React.ReactNode
  onOpen: () => void
}

export function DialogTrigger({ children, onOpen }: DialogTriggerProps) {
  return React.cloneElement(React.Children.only(children) as React.ReactElement, {
    onClick: (e: React.MouseEvent) => {
      e.preventDefault()
      onOpen()
    },
  })
}