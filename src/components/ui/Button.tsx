import * as React from 'react'
import { cn } from '@/lib/utils'

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'link' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({
    className,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    leftIcon,
    rightIcon,
    fullWidth,
    disabled,
    children,
    ...props
  }, ref) {
    const base = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50'
    const variants = {
      primary: 'bg-gold-500 text-white hover:bg-gold-600 active:bg-gold-700',
      secondary:
        'bg-slate-200 text-slate-900 hover:bg-slate-300 active:bg-slate-400',
      ghost:
        'bg-transparent text-slate-700 hover:bg-slate-100 active:bg-slate-200',
      outline:
        'border border-slate-200 bg-transparent text-slate-900 hover:bg-slate-50 active:bg-slate-100',
      danger:
        'bg-error text-white hover:bg-error-dark active:bg-error-dark',
      link:
        'bg-transparent text-gold-600 underline underline-offset-4 hover:text-gold-700',
    }
    const sizes = {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 py-2 text-sm',
      lg: 'h-11 px-8 py-3 text-lg',
    }

    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <span className="relative flex items-center gap-1">
              <span className="flex h-[1em] w-[1em] shrink-0 rounded-full border-2 border-current border-r-transparent animate-spin" />
              {children}
            </span>
          </>
        ) : (
          <>
            {leftIcon && <span className="mr-2 h-4 w-4 shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="ml-2 h-4 w-4 shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    )
  }
)
Button.displayName = 'Button'
