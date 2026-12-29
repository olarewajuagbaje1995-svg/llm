import * as React from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Settings,
  FileText,
  School,
  BookOpen,
  List,
  Calendar,
  CheckCircle,
  Edit,
  ClipboardList,
  ListChecks,
  UserPlus,
  Upload,
  Award,
  CreditCard,
  Banknote,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { MOCK_ADMIN_NAV } from '@/mock/data'

const ICONS: Record<string, React.ElementType> = {
  LayoutDashboard,
  Settings,
  FileText,
  School,
  BookOpen,
  List,
  Calendar,
  CheckCircle,
  Edit,
  ClipboardList,
  ListChecks,
  UserPlus,
  Upload,
  Award,
  CreditCard,
  Banknote,
}

export interface AdminShellProps {}

export function AdminShell() {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = React.useState(true)

  const breadcrumbs = location.pathname
    .split('/')
    .filter(Boolean)
    .map((segment, index, arr) => {
      const href = '/' + arr.slice(0, index + 1).join('/')
      return { label: segment.replace(/-/g, ' '), href, last: index === arr.length - 1 }
    })

  return (
    <div className="flex flex-col h-screen text-slate-900 overflow-hidden">
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur h-14">
        <div className="container flex h-full items-center justify-between px-4">
          <button
            className="inline-flex items-center justify-center rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            onClick={() => setSidebarOpen((p) => !p)}
            aria-expanded={sidebarOpen}
            aria-label="Toggle navigation"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-navy-900 text-white font-bold text-xs shadow-sm">
              ID
            </div>
            <span className="hidden sm:inline font-semibold text-navy-900">
              IDPPAG Admin
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm">Super Administrator</Button>
            <div className="h-8 w-8 rounded-full bg-slate-200" aria-label="User avatar" />
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-200 bg-white transform transition-transform duration-300',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          'md:relative md:translate-x-0 md:static md:inset-0 md:transform-none md:flex-shrink-0'
        )}
        aria-label="Admin navigation"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-slate-100 px-6">
            <span className="font-semibold text-slate-900">Academy admin</span>
            <button
              className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <nav className="flex-grow overflow-y-auto px-3 space-y-1" aria-label="Main">
            {MOCK_ADMIN_NAV.map((group) => (
              <div key={group.group} className="px-2 pt-2 pb-1">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                  {group.group}
                </h3>
                {group.items.map((item) => {
                  const Icon = ICONS[item.icon] || LayoutDashboard
                  return (
                    <NavLink
                      key={item.label}
                      to={item.href}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-warm-50 text-warm-700 shadow-sm'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-warm-600'
                        )
                      }
                      end={item.label === 'Dashboard'}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </NavLink>
                  )
                })}
              </div>
            ))}
          </nav>
          <div className="border-t border-slate-100 p-4">
            <MockIndicator message="Preview mode — admin data is mock." />
          </div>
        </div>
      </aside>

      {/* Page content */}
      <main className="flex-grow overflow-y-auto pt-14 md:pl-64 pb-8">
        <div className="container py-6">
          {/* Breadcrumbs */}
          <nav className="flex flex-wrap items-center gap-1 text-xs text-slate-500 mb-6" aria-label="Breadcrumb">
            <NavLink to="/" className="hover:text-warm-600">
              Home
            </NavLink>
            {breadcrumbs.map((crumb, i) => {
              if (i === 0) return null
              return (
                <React.Fragment key={crumb.label}>
                  <span className="text-slate-300">/</span>
                  {crumb.last ? (
                    <span className="text-slate-900 font-medium">{crumb.label}</span>
                  ) : (
                    <NavLink to={crumb.href} className="hover:text-warm-600">
                      {crumb.label}
                    </NavLink>
                  )}
                </React.Fragment>
              )
            })}
          </nav>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                {breadcrumbs[breadcrumbs.length - 1]?.label || 'Dashboard'}
              </h1>
              <p className="text-sm text-slate-500">
                Manage academy content and operations
              </p>
            </div>
            <Button variant="ghost" size="sm">Export</Button>
          </div>
          <Outlet context={{ breadcrumbs }} />
        </div>
      </main>
    </div>
  )
}
