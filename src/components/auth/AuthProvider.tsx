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

  useEffect(() => {
    let mounted = true

    const init = async () => {
      if (!isSupabaseReady || !supabase) {
        setIsLoading(false)
        return
      }

      // Listen for auth changes.
      const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!mounted) return
        setUser(session?.user ? await mapUser(session.user) : null)
        setIsLoading(false)
      })

      // Initial session.
      const { data } = await supabase.auth.getSession()
      if (!mounted) return
      setUser(data.session?.user ? await mapUser(data.session.user) : null)
      setIsLoading(false)

      return () => {
        sub.subscription.unsubscribe()
      }
    }

    init()
    return () => {
      mounted = false
    }
  }, [])

  const mapUser = async (authUser: { id: string; email?: string | null }): Promise<AuthUser> => {
    let roleCodes: string[] = []
    if (supabase) {
      const { data: roles } = await supabase.rpc('current_user_role_codes')
      if (roles) roleCodes = roles as string[]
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
    const { data } = await supabase.auth.getUser()
    setUser(data.user ? await mapUser(data.user) : null)
  }

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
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
