
import * as React from 'react'
import { cn } from '@/lib/utils'

export interface PageLayoutProps {
  children?: React.ReactNode
  className?: string
}

export function PageLayout({ children, className }: PageLayoutProps) {
  return (
    <div
      className={cn(
        'min-w-0 w-full overflow-x-clip bg-background text-slate-900',
        'px-4 sm:px-6 lg:px-10 xl:px-12',
        className
      )}
    >
      <div className="mx-auto w-full max-w-[1440px] 2xl:max-w-[1520px]">
        {children}
      </div>
    </div>
  )
}
