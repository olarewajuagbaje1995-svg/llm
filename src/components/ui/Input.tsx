import * as React from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  required?: boolean
  /** When true on a password input, renders a show/hide eye toggle. */
  passwordToggle?: boolean
}

export function Input({
  className,
  label,
  error,
  helperText,
  required,
  id,
  passwordToggle = false,
  ...props
}: InputProps) {
  const inputId = id || React.useId()
  const isPassword = props.type === 'password' && passwordToggle
  const [show, setShow] = React.useState(false)

  return (
    <div className={cn('space-y-1', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {label} {required && <span className="text-error ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      {isPassword ? (
        <div className="relative">
          <input
            id={inputId}
            {...props}
            type={show ? 'text' : 'password'}
            className={cn(
              'block w-full rounded-md border border-slate-300 bg-white pr-11 pl-3 py-2 text-slate-900 placeholder-slate-400',
              'focus:ring-2 focus:ring-warm-500 focus:border-warm-500 focus:outline-none',
              'disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed',
              'invalid:border-error invalid:focus:ring-error invalid:focus:border-error',
              error && 'invalid:border-error invalid:focus:ring-error',
              className
            )}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
          />
          <button
            type="button"
            aria-pressed={show}
            aria-expanded={show}
            aria-label={show ? 'Hide password' : 'Show password'}
            onClick={() => setShow((prev) => !prev)}
            className="absolute inset-y-0 right-0 px-3 items-center text-slate-500 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-500 focus-visible:ring-offset-2"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      ) : (
        <input
          id={inputId}
          className={cn(
            'block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder-slate-400',
            'focus:ring-2 focus:ring-warm-500 focus:border-warm-500 focus:outline-none',
            'disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed',
            'invalid:border-error invalid:focus:ring-error invalid:focus:border-error',
            error && 'invalid:border-error invalid:focus:ring-error',
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
          {...props}
        />
      )}
      {error && (
        <p id={`${inputId}-error`} className="text-sm text-error" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${inputId}-helper`} className="text-sm text-slate-500">
          {helperText}
        </p>
      )}
    </div>
  )
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  helperText?: string
  required?: boolean
  children: React.ReactNode
}

export function Select({
  className,
  label,
  error,
  helperText,
  required,
  id,
  children,
  ...props
}: SelectProps) {
  const selectId = id || React.useId()
  return (
    <div className="space-y-1">
      {label && (
        <label
          htmlFor={selectId}
          className="text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {label} {required && <span className="text-error ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          'block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900',
          'focus:ring-2 focus:ring-warm-500 focus:border-warm-500 focus:outline-none',
          'disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed',
          error && 'border-error focus:ring-error focus:border-error',
          className
        )}
        aria-invalid={error ? 'true' : 'false'}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={`${selectId}-error`} className="text-sm text-error" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${selectId}-helper`} className="text-sm text-slate-500">
          {helperText}
        </p>
      )}
    </div>
  )
}

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  required?: boolean
}

export function Textarea({
  className,
  label,
  error,
  helperText,
  required,
  id,
  ...props
}: TextareaProps) {
  const textareaId = id || React.useId()
  return (
    <div className="space-y-1">
      {label && (
        <label
          htmlFor={textareaId}
          className="text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {label} {required && <span className="text-error ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        className={cn(
          'block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder-slate-400',
          'focus:ring-2 focus:ring-warm-500 focus:border-warm-500 focus:outline-none',
          'disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed',
          error && 'border-error focus:ring-error focus:border-error',
          className
        )}
        aria-invalid={error ? 'true' : 'false'}
        {...props}
      />
      {error && (
        <p id={`${textareaId}-error`} className="text-sm text-error" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${textareaId}-helper`} className="text-sm text-slate-500">
          {helperText}
        </p>
      )}
    </div>
  )
}
