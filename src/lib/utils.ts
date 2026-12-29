import { type ClassValue, clsx as clsxFn } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsxFn(inputs))
}

export function formatCurrency(amount: number, currency = 'NGN') {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
  }).format(amount)
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  }).format(new Date(date))
}

export function formatRelative(date: string | Date) {
  return new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' }).format(
    Math.round((new Date(date).getTime() - Date.now()) / 86400000),
    'days'
  )
}
