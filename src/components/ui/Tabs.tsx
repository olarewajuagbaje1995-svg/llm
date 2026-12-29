import * as React from 'react'
import { cn } from '@/lib/utils'

const TabsContext = React.createContext<{
  value: string
  onValueChange: (value: string) => void
} | null>(null)

export function useTabs() {
  const context = React.useContext(TabsContext)
  if (!context) {
    throw new Error('useTabs must be used within a Tabs component')
  }
  return context
}

export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
}

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

export interface TabsTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
  children?: React.ReactNode
}

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
  children?: React.ReactNode
}

export function Tabs({
  className,
  children,
  defaultValue,
  value: valueProp,
  onValueChange,
}: TabsProps) {
  const [value, setValue] = React.useState(defaultValue ?? '')
  const controlled = valueProp !== undefined
  const current = controlled ? valueProp : value

  const handleChange = React.useCallback(
    (next: string) => {
      if (!controlled) setValue(next)
      onValueChange?.(next)
    },
    [controlled, onValueChange]
  )

  return (
    <TabsContext.Provider value={{ value: current, onValueChange: handleChange }}>
      <div className={cn('w-full', className)}>{children}</div>
    </TabsContext.Provider>
  )
}

export function TabsList({ className, children, ...props }: TabsListProps) {
  return (
    <div
      className={cn(
        'inline-flex h-10 items-center justify-center rounded-lg bg-slate-100 p-1 text-slate-500',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function TabsTrigger({
  className,
  value,
  children,
  ...props
}: TabsTriggerProps) {
  const { value: currentValue, onValueChange } = useTabs()
  const selected = currentValue === value
  return (
    <button
      onClick={() => onValueChange(value)}
      aria-selected={selected}
      className={cn(
        'flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium transition-colors',
        selected
          ? 'bg-white text-slate-900 shadow-sm ring-1 ring-warm-500'
          : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function TabsContent({
  className,
  value,
  children,
  ...props
}: TabsContentProps) {
  const { value: currentValue } = useTabs()
  const selected = currentValue === value
  if (!selected) return null
  return (
    <div className={cn('mt-2 focus:outline-none', className)} {...props}>
      {children}
    </div>
  )
}

Tabs.displayName = 'Tabs'
TabsList.displayName = 'TabsList'
TabsTrigger.displayName = 'TabsTrigger'
TabsContent.displayName = 'TabsContent'
