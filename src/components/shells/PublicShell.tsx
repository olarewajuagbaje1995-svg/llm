import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ChevronDown, Menu, X, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/Button'

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/programmes', label: 'Programmes' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/admissions', label: 'Admissions' },
  { to: '/contact', label: 'Contact' },
]

const MORE_LINKS = [
  { to: '/faculty', label: 'Faculty' },
  { to: '/resources', label: 'Resources' },
  { to: '/career-centre', label: 'Career Centre' },
  { to: '/verify-certificate', label: 'Verify Certificate' },
  { to: '/faqs', label: 'FAQs' },
  // { to: '/admin/login', label: 'Admin Login' },
]

export function PublicShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)
  const location = useLocation()

  useEffect(() => {
    setMoreOpen(false)
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const isMoreActive = MORE_LINKS.some((item) => location.pathname.startsWith(item.to))

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 font-semibold text-slate-900">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 text-white font-bold text-xs shadow-sm">
              ID
            </span>
            <span className="tracking-tight">IDPPAG Academy</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  isActive
                    ? 'text-gold-700 underline underline-offset-8 decoration-2 decoration-gold-700'
                    : 'text-slate-600 hover:text-navy-900 transition-colors'
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                className={
                  'inline-flex items-center gap-1 transition-colors ' +
                  (isMoreActive
                    ? 'text-gold-700 underline underline-offset-8 decoration-2 decoration-gold-700'
                    : 'text-slate-600 hover:text-navy-900')
                }
              >
                More
                <ChevronDown className={'h-4 w-4 transition-transform ' + (moreOpen ? 'rotate-180' : '')} />
              </button>

              {moreOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
                  {MORE_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block px-4 py-2 text-sm text-slate-700 hover:bg-warm-50 hover:text-navy-900"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <Link to="/login">
              <Button size="sm">Student login</Button>
            </Link>
          </div>

          <button
            type="button"
            aria-label="Toggle navigation"
            className="lg:hidden rounded-md p-2 text-slate-700 hover:bg-slate-100"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            {[...NAV_LINKS, ...MORE_LINKS].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={('end' in item ? (item as { end?: boolean }).end : undefined)}
                className={({ isActive }) =>
                  'block rounded-md px-3 py-2 text-sm font-medium ' +
                  (isActive ? 'bg-warm-50 text-gold-700' : 'text-slate-700 hover:bg-slate-50 hover:text-navy-900')
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <Link to="/login">
                <Button className="w-full" size="sm">Student login</Button>
              </Link>
              <Link to="/admin/login">
                <Button variant="outline" className="w-full" size="sm">Admin login</Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 text-slate-600">
        <div className="container py-12 grid gap-8 md:grid-cols-4 text-sm">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-gold-700" />
              IDPPAG Academy
            </div>
            <p className="max-w-md text-slate-600 leading-relaxed">
              Developing Professionals. Building Digital Trust. Shaping the Future.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-slate-900">Academy</div>
            <ul className="space-y-1.5">
              <li><Link to="/programmes" className="hover:text-slate-900">Programmes</Link></li>
              <li><Link to="/admissions" className="hover:text-slate-900">Admissions</Link></li>
              <li><Link to="/faculty" className="hover:text-slate-900">Faculty</Link></li>
              <li><Link to="/resources" className="hover:text-slate-900">Resources</Link></li>
              <li><Link to="/faqs" className="hover:text-slate-900">FAQs</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-semibold text-slate-900">Portals & Legal</div>
            <ul className="space-y-1.5">
              <li><Link to="/login" className="hover:text-slate-900">Student login</Link></li>
              <li><Link to="/admin/login" className="hover:text-slate-900">Admin login</Link></li>
              <li><Link to="/verify-certificate" className="hover:text-slate-900">Verify certificate</Link></li>
              <li><Link to="/privacy-notice" className="hover:text-slate-900">Privacy notice</Link></li>
              <li><Link to="/terms" className="hover:text-slate-900">Terms</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-200/80 py-4 text-center text-xs text-slate-500">
          (c) {new Date().getFullYear()} IDPPAG Academy. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
