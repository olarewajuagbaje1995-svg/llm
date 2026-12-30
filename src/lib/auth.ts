// Phase 4: Registration, profiles, applications and enrolment foundation
//
// Auth service layer built on the typed Supabase client. Falls back to
// mock/preview mode when Supabase is unconfigured, so the app works offline
// with clearly labelled indicators.

import { supabase, isSupabaseReady } from '@/lib/supabase'

export type UserRole = 'student' | 'registrar' | 'programme_coordinator' | 'super_administrator' | string

export interface AuthUser {
  id: string
  email: string | null
  roleCodes: string[]
  user_metadata?: Record<string, unknown> | null
}

export interface AuthState {
  user: AuthUser | null
  isLoading: boolean
  isAuthenticated: boolean
}

// --- Mock/preview auth -----------------------------------------------------

export function useAuth() {
  // Placeholder hook — replaced by real Supabase auth session listener in
  // src/components/auth/AuthProvider when a Supabase project is linked.
  return {
    user: null,
    isLoading: false,
    isAuthenticated: false,
    signIn: async () => { throw new Error('Supabase not configured') },
    signUp: async () => { throw new Error('Supabase not configured') },
    signOut: async () => { throw new Error('Supabase not configured') },
    resetPassword: async () => { throw new Error('Supabase not configured') },
  } as const
}

export async function signInWithPassword(email: string, password: string) {
  if (!isSupabaseReady || !supabase) {
    throw new Error('Supabase is not configured. Preview mode: sign-in unavailable.')
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signUp({
  email,
  password,
  fullName,
}: {
  email: string
  password: string
  fullName: string
}) {
  if (!isSupabaseReady || !supabase) {
    throw new Error('Supabase is not configured. Preview mode: sign-up unavailable.')
  }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  })
  if (error) throw error
  return data
}

export async function signOut() {
  if (!isSupabaseReady || !supabase) {
    throw new Error('Supabase is not configured. Preview mode: sign-out unavailable.')
  }
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function resetPassword(email: string) {
  if (!isSupabaseReady || !supabase) {
    throw new Error('Supabase is not configured. Preview mode: password reset unavailable.')
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset`,
  })
  if (error) throw error
}

export function hasRole(user: AuthUser | null, required: UserRole[]): boolean {
  if (!user) return false
  return required.some((r) => user.roleCodes.includes(r))
}

export function isStudent(user: AuthUser | null): boolean {
  return hasRole(user, ['student'])
}

export function isStaff(user: AuthUser | null): boolean {
  return hasRole(user, [
    'super_administrator',
    'registrar',
    'academic_director',
    'programme_coordinator',
    'student_support_officer',
  ])
}

export function isSuperAdminOrRegistrar(user: AuthUser | null): boolean {
  return hasRole(user, ['super_administrator', 'registrar'])
}
