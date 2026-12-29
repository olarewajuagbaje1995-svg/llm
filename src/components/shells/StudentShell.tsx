import * as React from 'react'
import { NavLink } from 'react-router-dom'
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
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { MockIndicator } from '@/components/ui/MockIndicator'

const NAV_ITEMS = [
  { label: 'Overview', href: '/student', icon: 'LayoutDashboard' },
  { label: 'My Programme', href: '/student/programme', icon: 'School' },
  { label: '30-Day Challenge', href: '/student/challenge', icon: 'Calendar' },
  { label: 'My Courses', href: '/student/courses', icon: 'Library' },
  { label: 'Learning Centre', href: '/student/learning', icon: 'BookOpen' },
  { label: 'Module Assessments', href: '/student/assessments', icon: 'CheckCircle' },
  { label: 'Assignment Centre', href: '/student/assignments', icon: 'Upload' },
  { label: 'My Portfolio', href: '/student/portfolio', icon: 'Briefcase' },
  { label: 'My Grades', href: '/student/grades', icon: 'Award' },
  { label: 'Final Project', href: '/student/final-project', icon: 'Award' },
  { label: 'My Badges', href: '/student/badges', icon: 'Award' },
  { label: 'My Certificates', href: '/student/certificates', icon: 'FileText' },
  { label: 'Announcements', href: '/student/announcements', icon: 'Bell' },
  { label: 'Support Centre', href: '/student/support', icon: 'HelpCircle' },
  { label: 'Payments', href: '/student/payments', icon: 'CreditCard' },
  { label: 'My Profile', href: '/student/profile', icon: 'User' },
]

const ICONS: Record<string, React.ElementType> = {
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
}

export interface StudentShellProps {
  children?: React.ReactNode
}

export function StudentShell({ children }: StudentShellProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768

  return (
    <div className="flex flex-col h-screen text-slate-900 overflow-hidden">
      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur h-14">
        <div className="container flex h-full items-center justify-between px-4">
          <button
            className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-slate-600 hover:bg-slate-100"
            onClick={() => setSidebarOpen((p) => !p)}
            aria-expanded={sidebarOpen}
            aria-label="Toggle navigation"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-warm-500 text-white font-bold text-xs shadow-sm">
              ID
            </div>
            <span className="hidden sm:inline font-semibold text-navy-900">
              IDPPAG LEARN
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm">Support</Button>
            <Button variant="ghost" size="sm" className="hidden sm:flex">My profile</Button>
            <div className="h-8 w-8 rounded-full bg-slate-200" aria-label="User avatar" />
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-200 bg-white transform transition-transform duration-300',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          'md:relative md:translate-x-0 md:flex-shrink-0'
        )}
        aria-label="Main navigation"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-slate-100 px-6">
            <span className="font-semibold text-slate-900">My learning</span>
            <button
              className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex-grow overflow-y-auto px-4 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = ICONS[item.icon] || BookOpen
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
                  end={item.label === 'Overview'}
                  onClick={() => {
                    if (mobile) setSidebarOpen(false)
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>
          <div className="border-t border-slate-100 p-4">
            <MockIndicator message="Preview mode — student data is mock." />
          </div>
        </div>
      </aside>

      {/* Page content */}
      <main className="flex-grow overflow-y-auto pt-14 md:pl-64 pb-8">
        <div className="container py-6">{children}</div>
      </main>

      {/* Mobile sidebar backdrop */}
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
