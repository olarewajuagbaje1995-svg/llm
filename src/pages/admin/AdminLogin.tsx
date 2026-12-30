import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'
import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase, isSupabaseReady } from '@/lib/supabase'
import { signInWithPassword } from '@/lib/auth'

const ALLOWED_ADMIN_ROLES = new Set([
  'admin',
  'super_admin',
  'registrar',
  'staff',
  'assessor',
  'faculty',
])

export function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setError('Please enter your staff or administrator email address.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.')
      return
    }
    if (!password) {
      setError('Please enter your password.')
      return
    }

    try {
      setSubmitting(true)
      await signInWithPassword(trimmedEmail, password)

      if (isSupabaseReady && supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (user) {
          const { data: profile } = await (supabase as any)
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .maybeSingle()

          const role =
            (typeof profile?.role === 'string' && profile.role.toLowerCase()) ||
            (typeof user.app_metadata?.role === 'string' && user.app_metadata.role.toLowerCase()) ||
            (typeof user.user_metadata?.role === 'string' && user.user_metadata.role.toLowerCase()) ||
            ''

          if (role && !ALLOWED_ADMIN_ROLES.has(role)) {
            navigate('/unauthorized', { replace: true })
            return
          }
        }
      }

      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin sign-in failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-background text-slate-900 pb-20">
      <SEO
        title="Admin Login | IDPPAG Academy"
        description="Authorized staff, registrar, assessor, and administrator sign-in for IDPPAG Academy."
      />

      {/* Navy + Gold Header */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 82% 20%, rgba(198,163,74,.22), transparent 36%), radial-gradient(circle at 12% 85%, rgba(37,99,235,.22), transparent 40%)',
          }}
        />
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="max-w-xl mx-auto text-center space-y-4 animate-slide-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-[.18em] text-gold-300">
              Restricted Workspace · Staff &amp; Governance
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Admin <span className="text-gold-300">login.</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Sign in with an authorized staff, registrar, assessor, or administrator account to
              manage cohorts, rubrics, and final sign-offs.
            </p>
          </div>
        </div>
      </section>

      {/* Form Card */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        <div className="max-w-md mx-auto space-y-5 animate-slide-up">
          {!isSupabaseReady && (
            <MockIndicator message="Preview mode — admin sign-in is not connected to a live Supabase backend." />
          )}

          <div className="rounded-2xl border border-slate-200 border-t-4 border-t-gold-500 bg-white p-6 sm:p-8 shadow-lg space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-500">
                <LockKeyhole className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-navy-900">Administrative Console</h2>
                <p className="text-xs text-slate-500">Role-verified session required</p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                placeholder="registrar@idppag.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                passwordToggle
              />

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full bg-gold-500 hover:bg-gold-400 text-navy-900 font-bold gap-2"
              >
                {submitting ? 'Signing in…' : 'Admin sign in'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="border-t border-slate-100 pt-4 flex items-center justify-between text-xs sm:text-sm text-slate-600">
              <Link
                to="/login"
                className="inline-flex items-center gap-1 font-semibold text-navy-900 hover:text-warm-600"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Student login
              </Link>
              <Link
                to="/forgot-password"
                className="inline-flex items-center gap-1 font-medium text-warm-600 hover:underline"
              >
                <KeyRound className="h-3.5 w-3.5" /> Forgot password?
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-warm-600 shrink-0" />
              Privileged actions are subject to audit logging.
            </span>
            <Link to="/unauthorized" className="font-semibold text-blue-800 hover:underline shrink-0">
              Role policy
            </Link>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-warm-600" />
            <span>IDPPAG Academy · Separated Admin &amp; Student Auth</span>
          </div>
        </div>
      </section>
    </div>
  )
}
