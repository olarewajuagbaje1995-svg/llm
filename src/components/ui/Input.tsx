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
  /** Optional classes for the outer field wrapper (defaults to full width). */
  wrapperClassName?: string
}

const fieldControlBase =
  'block w-full min-w-0 rounded-md border border-slate-300 bg-white py-2 text-slate-900 placeholder-slate-400 ' +
  'focus:ring-2 focus:ring-warm-500 focus:border-warm-500 focus:outline-none ' +
  'disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed ' +
  'invalid:border-error invalid:focus:ring-error invalid:focus:border-error'

export function Input({
  className,
  wrapperClassName,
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
    <div className={cn('w-full min-w-0 space-y-1', wrapperClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {label} {required && <span className="text-error ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      {isPassword ? (
        <div className="relative w-full min-w-0">
          <input
            id={inputId}
            {...props}
            type={show ? 'text' : 'password'}
            className={cn(
              fieldControlBase,
              'pr-11 pl-3',
              error && 'border-error focus:ring-error focus:border-error',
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
            className="absolute inset-y-0 right-0 flex px-3 items-center text-slate-500 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus:ring-warm-500 focus-visible:ring-offset-2"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      ) : (
        <input
          id={inputId}
          className={cn(
            fieldControlBase,
            'px-3',
            error && 'border-error focus:ring-error focus:border-error',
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
  wrapperClassName?: string
  children: React.ReactNode
}

export function Select({
  className,
  wrapperClassName,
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
    <div className={cn('w-full min-w-0 space-y-1', wrapperClassName)}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {label} {required && <span className="text-error ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          fieldControlBase,
          'px-3',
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
  wrapperClassName?: string
}

export function Textarea({
  className,
  wrapperClassName,
  label,
  error,
  helperText,
  required,
  id,
  ...props
}: TextareaProps) {
  const textareaId = id || React.useId()
  return (
    <div className={cn('w-full min-w-0 space-y-1', wrapperClassName)}>
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {label} {required && <span className="text-error ml-1" aria-hidden="true">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        className={cn(
          fieldControlBase,
          'px-3',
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