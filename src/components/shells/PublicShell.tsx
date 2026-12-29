import * as React from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ChevronDown, Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'

const PRIMARY_NAV = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Programmes', href: '/programmes' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'Admissions', href: '/admissions' },
  { label: 'Contact', href: '/contact' },
]

const MORE_NAV = [
  { label: 'Faculty', href: '/faculty' },
  { label: 'Resources', href: '/resources' },
  { label: 'Career Centre', href: '/career-centre' },
  { label: 'Verify Certificate', href: '/verify-certificate' },
  { label: 'FAQs', href: '/faqs' },
]

// Check these paths against the routes in App.tsx
const LEGAL_LINKS = [
  { label: 'Privacy notice', href: '/privacy-notice' },
  { label: 'Cookie notice', href: '/cookie-notice' },
  { label: 'Terms', href: '/terms' },
  { label: 'Refund policy', href: '/refund-policy' },
]

const desktopLink = ({ isActive }: { isActive: boolean }) =>
  cn(
    'whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors hover:text-warm-600',
    isActive ? 'border-warm-500 text-warm-600' : 'border-transparent text-slate-600'
  )

const stackedLink = ({ isActive }: { isActive: boolean }) =>
  cn(
    'block rounded-md px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-warm-50 text-warm-600' : 'text-slate-600 hover:bg-slate-50 hover:text-warm-600'
  )

export interface PublicShellProps {
  children?: React.ReactNode
}

export function PublicShell({ children }: PublicShellProps) {
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [moreOpen, setMoreOpen] = React.useState(false)

  // Close menus and return to the top on every page change
  React.useEffect(() => {
    setMobileOpen(false)
    setMoreOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  const moreActive = MORE_NAV.some((item) => item.href === pathname)

  return (
    <div className="flex min-h-screen flex-col text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-warm-500 text-sm font-bold text-white">
              ID
            </span>
            <span className="whitespace-nowrap font-semibold tracking-tight text-navy-900">
              IDPPAG Academy
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
            {PRIMARY_NAV.map((item) => (
              <NavLink key={item.href} to={item.href} end={item.href === '/'} className={desktopLink}>
                {item.label}
              </NavLink>
            ))}

            <div
              className="relative"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setMoreOpen(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setMoreOpen(false)
              }}
            >
              <button
                type="button"
                onClick={() => setMoreOpen((open) => !open)}
                aria-expanded={moreOpen}
                className={cn(
                  'flex items-center gap-1 py-1 text-sm font-medium hover:text-warm-600',
                  moreActive ? 'text-warm-600' : 'text-slate-600'
                )}
              >
                More
                <ChevronDown className={cn('h-4 w-4 transition-transform', moreOpen && 'rotate-180')} />
              </button>
              {moreOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-md border border-slate-200 bg-white p-2 shadow-lg">
                  {MORE_NAV.map((item) => (
                    <NavLink key={item.href} to={item.href} className={stackedLink}>
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <Link
            to="/login"
            className="hidden shrink-0 rounded-md bg-warm-500 px-4 py-2 text-sm font-semibold text-white hover:bg-warm-600 lg:inline-flex"
          >
            Student login
          </Link>

          <button
            type="button"
            className="inline-flex items-center justify-center rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Mobile"
            className="max-h-[calc(100vh-4rem)] space-y-1 overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 lg:hidden"
          >
            {[...PRIMARY_NAV, ...MORE_NAV, { label: 'Student login', href: '/login' }].map((item) => (
              <NavLink key={item.href} to={item.href} end={item.href === '/'} className={stackedLink}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-grow">
        {/* Renders a passed-in page, or the matched nested route */}
        <div className="container py-10">{children ?? <Outlet />}</div>
      </main>

      <footer className="mt-auto border-t border-slate-200 bg-slate-50 py-10">
        <div className="container flex flex-col items-center justify-between gap-4 text-sm text-slate-500 md:flex-row">
          <p>© {new Date().getFullYear()} IDPPAG Academy. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-4">
            {LEGAL_LINKS.map((item) => (
              <Link key={item.href} to={item.href} className="transition-colors hover:text-warm-600">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}