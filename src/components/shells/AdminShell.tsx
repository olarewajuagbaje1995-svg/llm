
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
  Menu,
  X,
  LogOut,
  ChevronRight,
} from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { signOut } from '@/lib/auth'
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
  const [sidebarOpen, setSidebarOpen] = React.useState(false)

  const breadcrumbs = location.pathname
    .split('/')
    .filter(Boolean)
    .map((segment, index, arr) => {
      const href = '/' + arr.slice(0, index + 1).join('/')
      return {
        label: segment.replace(/-/g, ' '),
        href,
        last: index === arr.length - 1,
      }
    })

  const pageTitle =
    breadcrumbs[breadcrumbs.length - 1]?.label || 'Dashboard'

  const handleLogout = async () => {
    try {
      await signOut()
    } catch {
      // Supabase not configured or sign-out failed; treat as logged out locally.
    }
    window.location.href = '/'
  }

  React.useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  React.useEffect(() => {
    if (!sidebarOpen) return

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false)
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [sidebarOpen])

  return (
    <div className="flex h-screen min-h-0 overflow-hidden bg-[#F7F8FA] text-[#152238]">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#101D35]/40 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-200/80 bg-white transition-transform duration-300 md:static md:z-30 md:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Admin navigation"
      >
        {/* Sidebar brand */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center bg-[#101D35] text-sm font-bold tracking-wide text-white">
              ID
            </div>
            <div>
              <p className="font-serif text-[17px] font-semibold leading-tight text-[#101D35]">
                IDPPAG
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A78332]">
                Academy Administration
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
            className="rounded-md p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#101D35] md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable navigation */}
        <nav
          className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-5"
          aria-label="Main navigation"
        >
          {MOCK_ADMIN_NAV.map((group) => (
            <div key={group.group}>
              <h3 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#A78332]">
                {group.group}
              </h3>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = ICONS[item.icon] || LayoutDashboard

                  return (
                    <NavLink
                      key={item.label}
                      to={item.href}
                      end={item.label === 'Dashboard'}
                      className={({ isActive }) =>
                        cn(
                          'group relative flex items-center gap-3 px-3 py-[11px] text-[13px] font-medium transition-colors duration-150',
                          isActive
                            ? 'bg-[#F5F3EE] text-[#101D35]'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-[#101D35]'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span className="absolute bottom-2 left-0 top-2 w-[3px] bg-[#C6A34A]" />
                          )}

                          <Icon
                            className={cn(
                              'h-[17px] w-[17px] shrink-0',
                              isActive
                                ? 'text-[#A78332]'
                                : 'text-slate-400 group-hover:text-[#A78332]'
                            )}
                            strokeWidth={1.8}
                          />

                          <span className="flex-1">{item.label}</span>

                          {isActive && (
                            <ChevronRight className="h-3.5 w-3.5 text-[#A78332]" />
                          )}
                        </>
                      )}
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Fixed bottom logout section */}
        <div className="shrink-0 border-t border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#F5F3EE] text-[#A78332]">
              <School className="h-[17px] w-[17px]" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#101D35]">
                IDPPAG Academy
              </p>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Administration portal
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleLogout}
            className="flex h-10 w-full items-center justify-start gap-3 border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4" />
            <span>Log out</span>
          </Button>
        </div>
      </aside>

      {/* Main application area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* Top navigation */}
        <header className="z-30 flex h-[76px] shrink-0 items-center justify-between border-b border-slate-200/80 bg-white px-5 sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              aria-expanded={sidebarOpen}
              className="flex h-9 w-9 items-center justify-center border border-slate-200 text-slate-600 transition-colors hover:bg-[#F5F3EE] hover:text-[#101D35] md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <p className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 sm:block">
                IDPPAG Academy
              </p>
              <p className="truncate text-sm font-semibold text-[#101D35]">
                Administration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-[#101D35]">
                Super Administrator
              </p>
              <p className="mt-0.5 text-[10px] text-slate-500">
                Admin account
              </p>
            </div>

            <div
              className="flex h-9 w-9 items-center justify-center border border-[#E7DFCE] bg-[#F5F3EE] text-xs font-bold text-[#8B6F2B]"
              aria-label="Administrator avatar"
            >
              SA
            </div>
          </div>
        </header>

        {/* Scrollable page content */}
        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1600px] px-5 py-7 sm:px-8 sm:py-8 lg:px-10 lg:py-9">

            {/* Breadcrumbs */}
            <nav
              className="mb-6 flex flex-wrap items-center gap-2 text-xs"
              aria-label="Breadcrumb"
            >
              <NavLink
                to="/admin"
                className="text-slate-400 transition-colors hover:text-[#A78332]"
              >
                Home
              </NavLink>

              {breadcrumbs.map((crumb) => (
                <React.Fragment key={crumb.href}>
                  <ChevronRight className="h-3 w-3 text-slate-300" />

                  {crumb.last ? (
                    <span className="font-medium capitalize text-[#101D35]">
                      {crumb.label}
                    </span>
                  ) : (
                    <NavLink
                      to={crumb.href}
                      className="capitalize text-slate-400 transition-colors hover:text-[#A78332]"
                    >
                      {crumb.label}
                    </NavLink>
                  )}
                </React.Fragment>
              ))}
            </nav>

            {/* Page heading */}
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-6">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#A78332]">
                  Academy management
                </p>

                <h1 className="font-serif text-3xl font-semibold capitalize tracking-tight text-[#101D35] sm:text-[34px]">
                  {pageTitle}
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                  Manage academy content, learning activities and operations.
                </p>
              </div>
            </div>

            <Outlet context={{ breadcrumbs }} />
          </div>
        </main>
      </div>
    </div>
  )
}
