import * as React from 'react'
import { cn } from '@/lib/utils'

const DropdownContext = React.createContext<{
  open: boolean
  onOpenChange: (open: boolean) => void
} | null>(null)

export function useDropdown() {
  const ctx = React.useContext(DropdownContext)
  if (!ctx) throw new Error('useDropdown must be used within Dropdown')
  return ctx
}

export interface DropdownProps {
  children: React.ReactElement
}

export interface DropdownTriggerProps {
  children: React.ReactElement
}

export interface DropdownMenuProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

export function Dropdown({ children }: DropdownProps) {
  const [open, setOpen] = React.useState(false)
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setOpen((prev) => !prev)
  }

  // Close when clicking outside
  React.useEffect(() => {
    if (!open) return
    const handleOutside = (e: MouseEvent) => {
      const root = document.getElementById('root')
      if (root && !root.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  const trigger = React.Children.only(children) as React.ReactElement
  return (
    <DropdownContext.Provider value={{ open, onOpenChange: setOpen }}>
      <>
        {React.cloneElement(trigger, {
          onClick: handleClick,
          'aria-expanded': open,
        })}
        {React.cloneElement(trigger.props.children as React.ReactElement, {
          open,
        })}
      </>
    </DropdownContext.Provider>
  )
}

export function DropdownTrigger({ children }: DropdownTriggerProps) {
  const { open } = useDropdown()
  return React.cloneElement(children as React.ReactElement, {
    'aria-expanded': open,
  })
}

export function DropdownMenu({
  children,
  className,
  ...props
}: DropdownMenuProps) {
  const { open } = useDropdown()
  if (!open) return null
  return (
    <div
      className={cn(
        'z-50 w-56 rounded-xl border border-slate-200 bg-white shadow-lg ring-1 ring-slate-900/10',
        className
      )}
      {...props}
    >
      <div className="flex flex-col gap-1 py-2">{children}</div>
    </div>
  )
}

export interface DropdownItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode
  onClick?: () => void
  disabled?: boolean
}

export function DropdownItem({
  className,
  children,
  onClick,
  disabled,
  ...props
}: DropdownItemProps) {
  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={cn(
        'flex w-full items-center rounded-md px-3 py-2 text-sm outline-none',
        disabled
          ? 'text-slate-400'
          : 'bg-slate-100 text-slate-900 hover:bg-slate-200 focus:bg-slate-200 focus:ring-warm-500',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function DropdownSeparator({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('h-px bg-slate-200 my-1', className)} {...props} role="separator" aria-orientation="horizontal" />
  )
}
