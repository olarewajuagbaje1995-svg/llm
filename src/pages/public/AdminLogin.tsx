import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { signInWithPassword, signOut } from '@/lib/auth'
import { supabase, isSupabaseReady } from '@/lib/supabase'

const STAFF_ROLES = [
  'super_administrator',
  'registrar',
  'academic_director',
  'programme_coordinator',
]

export function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const authUser = await signInWithPassword(email, password)
      let roleCodes = authUser?.roleCodes ?? []

      if (roleCodes.length === 0 && isSupabaseReady) {
        const { data: roles } = await supabase.rpc('current_user_role_codes')
        if (Array.isArray(roles)) roleCodes = roles as string[]
      }

      const isStaffUser = STAFF_ROLES.some((code) => roleCodes.includes(code))
      if (!isStaffUser) {
        await signOut()
        setError('This account does not have admin/staff permissions.')
        return
      }

      const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
      const target = fromPath && fromPath.startsWith('/admin') ? fromPath : '/admin'
      navigate(target, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin sign-in failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-12">
      <SEO title="Admin login" description="Sign in to IDPPAG LEARN administration." />
      <MockIndicator message="Preview mode — admin sign-in is not connected to a Supabase backend." />

      <div className="container px-4">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-semibold text-slate-900 mb-2">Admin login</h1>
          <p className="text-slate-600 mb-6">
            Sign in with an authorized staff, registrar, or administrator account.
          </p>

          {error && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Admin sign in'}
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm text-slate-600">
            <Link to="/login" className="hover:underline">
              Student login
            </Link>
            <Link to="/forgot-password" className="hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
