import * as React from 'react'
import { NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { MockIndicator } from '@/components/ui/MockIndicator'

const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Programmes', href: '/programmes' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'Admissions', href: '/admissions' },
  { label: 'Faculty', href: '/faculty' },
  { label: 'Resources', href: '/resources' },
  { label: 'Career Centre', href: '/career-centre' },
  { label: 'Verify Certificate', href: '/verify-certificate' },
  { label: 'FAQs', href: '/faqs' },
  { label: 'Contact', href: '/contact' },
]

export interface PublicShellProps {
  children?: React.ReactNode
}

export function PublicShell({ children }: PublicShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)

  return (
    <div className="flex flex-col min-h-screen text-slate-900">
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-warm-500 text-white font-bold text-sm shadow-sm">
              ID
            </div>
            <span className="font-semibold tracking-tight text-navy-900">
              IDPPAG Academy
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {NAV_ITEMS.map((item) => {
              return (
                <NavLink
                  key={item.label}
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      'text-sm font-medium transition-colors hover:text-warm-600',
                      isActive ? 'text-warm-600' : 'text-slate-600'
                    )
                  }
                  end={item.label === 'Home'}
                >
                  {item.label}
                </NavLink>
              )
            })}
            <Button variant="ghost" size="sm">Student login</Button>
          </div>
          <button
            className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setMobileMenuOpen((p) => !p)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 pb-6 space-y-2">
            {NAV_ITEMS.map((item) => {
              return (
                <NavLink
                  key={item.label}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'block px-3 py-2 text-sm font-medium rounded-md transition-colors',
                      isActive
                        ? 'bg-warm-50 text-warm-600'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-warm-600'
                    )
                  }
                  end={item.label === 'Home'}
                >
                  {item.label}
                </NavLink>
              )
            })}
            <Button variant="ghost" className="w-full" size="sm" onClick={() => setMobileMenuOpen(false)}>
              Student login
            </Button>
          </div>
        )}
      </div>

      <main className="flex-grow">
        <MockIndicator />
        <div className="container py-10">{children}</div>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-10 mt-auto">
        <div className="container flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} IDPPAG Academy. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-warm-600 transition-colors">Privacy notice</a>
            <a href="#" className="hover:text-warm-600 transition-colors">Cookie notice</a>
            <a href="#" className="hover:text-warm-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-warm-600 transition-colors">Refund policy</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
