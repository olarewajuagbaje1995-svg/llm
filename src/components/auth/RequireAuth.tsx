// Phase 4: Registration, profiles, applications and enrolment foundation
//
// Role-gated route wrappers built on useAuth.
// - RequireAuth: user must be signed in.
// - RequireRole: user must hold one of the given role codes.
// - RequireStudent / RequireStaff: convenience aliases.
// - GuestOnly: redirects authenticated users away (for /login, /register).

import * as React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthProvider'

type RoleCheck = (user: { roleCodes: string[] } | null) => boolean

function roleMatcher(codes: string[]): RoleCheck {
  return (user) => !!user && codes.some((c) => user.roleCodes.includes(c))
}

export function RequireAuth({ children, fallback = '/login' }: { children?: React.ReactNode; fallback?: string }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return null
  if (!user) return <Navigate to={fallback} state={{ from: location }} replace />
  return <>{children}</>
}

export function RequireRole({
  children,
  roles,
  fallback = '/unauthorized',
}: {
  children?: React.ReactNode
  roles: string[]
  fallback?: string
}) {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return null
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (!roleMatcher(roles)(user)) return <Navigate to={fallback} replace />
  return <>{children}</>
}

export function RequireStudent({ children, fallback = '/unauthorized' }: { children?: React.ReactNode; fallback?: string }) {
  return (
    <RequireRole roles={['student']} fallback={fallback}>
      {children}
    </RequireRole>
  )
}

export function RequireStaff({
  children,
  fallback = '/unauthorized',
}: {
  children?: React.ReactNode
  fallback?: string
}) {
  return (
    <RequireRole
      roles={[
        'super_administrator',
        'registrar',
        'academic_director',
        'programme_coordinator',
        'student_support_officer',
      ]}
      fallback={fallback}
    >
      {children}
    </RequireRole>
  )
}

export function RequireAdmin({
  children,
  fallback = '/unauthorized',
}: {
  children?: React.ReactNode
  fallback?: string
}) {
  return (
    <RequireRole roles={['super_administrator', 'registrar']} fallback={fallback}>
      {children}
    </RequireRole>
  )
}

export function GuestOnly({ children, redirectTo }: { children?: React.ReactNode; redirectTo?: string }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return null
  if (user) {
    const staffRoles = ['super_administrator', 'registrar', 'academic_director', 'programme_coordinator']
    const isStaffUser = user.roleCodes?.some((r) => staffRoles.includes(r))
    const target = redirectTo ?? (isStaffUser ? '/admin' : '/student')
    return <Navigate to={target} state={{ from: location }} replace />
  }
  return <>{children}</>
}
