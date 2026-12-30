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

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-warm-50 text-navy-900'
      : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
  )

export interface StudentShellProps {
  children?: React.ReactNode
}

export function StudentShell({ children }: StudentShellProps) {
  const { pathname } = useLocation()
  const [sidebarOpen, setSidebarOpen] = React.useState(false)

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

  // Sizes in [brackets] work even if the Tailwind spacing scale is customised
  return (
    <div className="min-h-screen bg-background text-slate-900">
      <header className="fixed inset-x-0 top-0 z-30 flex h-[56px] items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-expanded={sidebarOpen}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
          <Link to="/student" className="flex items-center gap-2">
            <span className="flex h-[28px] w-[28px] items-center justify-center rounded-md bg-navy-900 text-xs font-bold text-white">
              ID
            </span>
            <span className="hidden font-semibold text-navy-900 sm:inline">IDPPAG LEARN</span>
          </Link>
        </div>

        <div className="flex items-center gap-4 text-sm font-medium text-slate-600">
          <Link to="/student/support" className="hover:text-navy-900">
            Support
          </Link>
          <Link
            to="/student/profile"
            className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-slate-200 hover:bg-slate-300"
            aria-label="My profile"
          >
            <User size={16} />
          </Link>
        </div>
      </header>

      {/* Drawer on mobile, fixed column below the top bar on desktop */}
      <aside
        className={cn(
          'fixed bottom-0 left-0 top-0 z-50 flex w-[256px] flex-col border-r border-slate-200 bg-white transition-transform duration-300',
          'md:visible md:top-[56px] md:z-20 md:translate-x-0',
          sidebarOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        )}
        aria-label="Student navigation"
      >
        <div className="flex h-[56px] shrink-0 items-center justify-between border-b border-slate-100 px-6">
          <span className="font-semibold text-navy-900">My learning</span>
          <button
            type="button"
            className="rounded-md p-2 text-slate-500 hover:bg-slate-100 md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
            <NavLink key={href} to={href} end={href === '/student'} className={linkClass}>
              <Icon size={16} className="shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="min-w-0 pb-8 pt-[56px] md:pl-[256px]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children ?? <Outlet />}
        </div>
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
