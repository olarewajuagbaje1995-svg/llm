// Phase 4: Registration, profiles, applications and enrolment foundation
//
// React context providing Supabase auth session state to the app.
// In preview/mock mode (no Supabase configured), exposes a not-authenticated
// state so protected routes correctly redirect to /login.

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase, isSupabaseReady } from '@/lib/supabase'
import type { AuthUser } from '@/lib/auth'

interface AuthContextType {
  user: AuthUser | null
  isLoading: boolean
  isAuthenticated: boolean
  roleError: string | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, fullName: string) => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [roleError, setRoleError] = useState<string | null>(null)

  // Dedupe in-flight current_user_role_codes RPC calls per user id so that
  // INITIAL_SESSION, SIGNED_IN and TOKEN_REFRESHED don't each fire a separate RPC.
  const roleCache = new Map<string, Promise<string[]>>()

  const fetchRoleCodes = async (userId: string): Promise<string[]> => {
    const inFlight = roleCache.get(userId)
    if (inFlight) return inFlight
    if (!supabase) return []

    const promise = (async () => {
      const { data, error } = await supabase.rpc('current_user_role_codes')
      if (error) throw error
      return (data as string[]) ?? []
    })()

    roleCache.set(userId, promise)
    try {
      return await promise
    } finally {
      roleCache.delete(userId)
    }
  }

  useEffect(() => {
    let mounted = true
    let subscription: { unsubscribe: () => void } | null = null

    const init = async () => {
      if (!isSupabaseReady || !supabase) {
        if (mounted) setIsLoading(false)
        return
      }

      // Listen for auth changes.
      const { data } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!mounted) return
        const resolvedUser = session?.user ? await mapUser(session.user) : null
        if (mounted) {
          setUser(resolvedUser)
          setIsLoading(false)
        }
      })
      subscription = data?.subscription ?? null

      // Initial session.
      const { data: sessionData } = await supabase.auth.getSession()
      if (!mounted) return
      setUser(sessionData.session?.user ? await mapUser(sessionData.session.user) : null)
      setIsLoading(false)
    }

    init()

    return () => {
      mounted = false
      subscription?.unsubscribe()
    }
  }, [])

  const mapUser = async (authUser: { id: string; email?: string | null }): Promise<AuthUser> => {
    let roleCodes: string[] = []
    let errorMessage: string | null = null
    if (supabase) {
      try {
        roleCodes = await fetchRoleCodes(authUser.id)
      } catch (err) {
        errorMessage = err instanceof Error ? err.message : 'Failed to load roles.'
        setRoleError(errorMessage)
      }
    }
    return {
      id: authUser.id,
      email: authUser.email ?? null,
      roleCodes,
    }
  }

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseReady || !supabase) throw new Error('Supabase is not configured.')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  const signUp = async (email: string, password: string, fullName: string) => {
    if (!isSupabaseReady || !supabase) throw new Error('Supabase is not configured.')
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })
    if (error) throw error
  }

  const signOut = async () => {
    if (!isSupabaseReady || !supabase) throw new Error('Supabase is not configured.')
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setUser(null)
    setRoleError(null)
  }

  const resetPassword = async (email: string) => {
    if (!isSupabaseReady || !supabase) throw new Error('Supabase is not configured.')
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset`,
    })
    if (error) throw error
  }

  const refreshUser = async () => {
    if (!isSupabaseReady || !supabase) return
    setRoleError(null)
    const { data } = await supabase.auth.getUser()
    setUser(data.user ? await mapUser(data.user) : null)
  }

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    roleError,
    signIn,
    signUp,
    signOut,
    resetPassword,
    refreshUser,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
