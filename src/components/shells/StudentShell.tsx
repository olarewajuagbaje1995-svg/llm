import * as React from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  School,
  Calendar,
  BookOpen,
  CheckCircle,
  Upload,
  Library,
  Briefcase,
  Award,
  FileText,
  Bell,
  HelpCircle,
  CreditCard,
  User,
  Menu,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { MockIndicator } from '@/components/ui/MockIndicator'

const NAV_ITEMS = [
  { label: 'Overview', href: '/student', icon: LayoutDashboard },
  { label: 'My Programme', href: '/student/programme', icon: School },
  { label: '30-Day Challenge', href: '/student/challenge', icon: Calendar },
  { label: 'My Courses', href: '/student/courses', icon: Library },
  { label: 'Learning Centre', href: '/student/learning', icon: BookOpen },
  { label: 'Module Assessments', href: '/student/assessments', icon: CheckCircle },
  { label: 'Assignment Centre', href: '/student/assignments', icon: Upload },
  { label: 'My Portfolio', href: '/student/portfolio', icon: Briefcase },
  { label: 'My Grades', href: '/student/grades', icon: Award },
  { label: 'Final Project', href: '/student/final-project', icon: Award },
  { label: 'My Badges', href: '/student/badges', icon: Award },
  { label: 'My Certificates', href: '/student/certificates', icon: FileText },
  { label: 'Announcements', href: '/student/announcements', icon: Bell },
  { label: 'Support Centre', href: '/student/support', icon: HelpCircle },
  { label: 'Payments', href: '/student/payments', icon: CreditCard },
  { label: 'My Profile', href: '/student/profile', icon: User },
]

export interface StudentShellProps {
  children?: React.ReactNode
}

export function StudentShell({ children }: StudentShellProps) {
  const { pathname } = useLocation()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)

  // Close the mobile drawer and return to the top on every page change
  React.useEffect(() => {
    setSidebarOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="min-h-screen text-slate-900">
      {/* Top bar */}
      <header className="fixed inset-x-0 top-0 z-40 h-14 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="flex h-full items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-expanded={sidebarOpen}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/student" className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-warm-500 text-xs font-bold text-white">
                ID
              </span>
              <span className="hidden font-semibold text-navy-900 sm:inline">IDPPAG LEARN</span>
            </Link>
          </div>

          <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
            <Link to="/student/support" className="hover:text-warm-600">
              Support
            </Link>
            <Link
              to="/student/profile"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 hover:bg-slate-300"
              aria-label="My profile"
            >
              <User className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Sidebar: drawer on mobile, fixed column below the top bar on desktop */}
      <aside
        className={cn(
          'fixed bottom-0 left-0 top-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300',
          'md:visible md:top-14 md:z-30 md:translate-x-0',
          sidebarOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-100 px-6">
          <span className="font-semibold">My learning</span>
          <button
            type="button"
            className="rounded-md p-2 text-slate-500 hover:bg-slate-100 md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Student" className="flex-1 space-y-1 overflow-y-auto px-4 py-3">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
            <NavLink
              key={href}
              to={href}
              end={href === '/student'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-warm-50 text-warm-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-warm-600'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <MockIndicator message="Preview mode — student data is mock." />
        </div>
      </aside>

      {/* Page content */}
      <main className="pb-8 pt-14 md:pl-64">
        {/* Renders a passed-in page, or the matched nested route */}
        <div className="container py-6">{children ?? <Outlet />}</div>
      </main>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  )
}