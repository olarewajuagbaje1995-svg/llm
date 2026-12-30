import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lock,
} from 'lucide-react'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { PageHeader, PageLayout } from '@/components/layouts'

export function ResetPasswordPage() {
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [hasRecoverySession, setHasRecoverySession] = useState(false)

  function validatePassword(password: string): string | null {
    if (password.length < 8) {
      return 'Password must be at least 8 characters long.'
    }
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter.'
    }
    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter.'
    }
    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number.'
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
      return 'Password must contain at least one special character.'
    }
    return null
  }

  function passwordStrength(password: string): { score: number; label: string } {
    let score = 0
    if (password.length >= 8) score += 1
    if (/[A-Z]/.test(password)) score += 1
    if (/[a-z]/.test(password)) score += 1
    if (/[0-9]/.test(password)) score += 1
    if (/[^A-Za-z0-9]/.test(password)) score += 1

    const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']
    return { score, label: labels[Math.min(score, 4)] ?? 'Too weak' }
  }

  function passwordBarColor(password: string): string {
    const { score } = passwordStrength(password)
    return score <= 1
      ? 'bg-red-500'
      : score <= 2
      ? 'bg-amber-400'
      : score <= 3
      ? 'bg-amber-500'
      : score <= 4
      ? 'bg-gold-500'
      : 'bg-success'
  }

  useEffect(() => {
    let mounted = true

    async function checkRecoverySession() {
      if (!supabase) {
        setHasRecoverySession(false)
        setError('Supabase is not configured. Password reset is unavailable in preview mode.')
        return
      }

      try {
        const { data, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError

        setHasRecoverySession(Boolean(data?.session))
        if (!data?.session) {
          setError('No valid password reset session found. This link may have expired or already been used.')
        }
      } catch (err) {
        setHasRecoverySession(false)
        setError(err instanceof Error ? err.message : 'Unable to verify the reset link. Please request a new one.')
      }
    }

    if (mounted) {
      void checkRecoverySession()
    }

    return () => {
      mounted = false
    }
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (!newPassword || !confirmPassword) {
      setError('Please enter and confirm your new password.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    const strengthError = validatePassword(newPassword)
    if (strengthError) {
      setError(strengthError)
      return
    }

    if (!hasRecoverySession) {
      setError('No valid password reset session found. Please request a new reset link.')
      return
    }

    if (!supabase) {
      setError('Supabase is not configured. Password reset is unavailable in preview mode.')
      return
    }

    setLoading(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword })
      if (updateError) {
        setError(updateError.message.includes('invalid token') || updateError.message.includes('expired')
          ? 'This reset link has expired or is invalid. Please request a new one.'
          : 'Unable to update your password. Please try again.')
        setLoading(false)
        return
      }

      setLoading(false)
      setSuccess(true)
      // Clear the recovery session from the URL so a refresh doesn't re-apply it.
      try {
        window.history.replaceState({}, document.title, window.location.pathname)
      } catch {
        // Ignore history errors in environments where the History API is restricted.
      }
    } catch (err) {
      setLoading(false)
      setError(err instanceof Error ? err.message : 'Unable to update your password. Please try again.')
    }
  }

  if (success) {
    return (
      <div className="bg-background text-slate-900 pb-20">
        <PageLayout>
          <PageHeader
            eyebrow="Account Recovery"
            title="Password reset complete"
            description="Your password has been updated successfully."
          />

          <section className="container mx-auto px-5 sm:px-8 lg:px-10 pt-10 space-y-10 animate-slide-up">
            <MockIndicator
              message="Preview mode — connected to Supabase only when a project is linked."
              forceShow
            />

            <div className="max-w-md mx-auto">
              <div className="rounded-2xl border border-slate-200 border-t-4 border-t-gold-500 bg-white p-6 sm:p-8 shadow-lg text-center space-y-5 animate-slide-up">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-success border border-success/20 text-white">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-xl font-bold text-navy-900">Your password has been reset</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    You can now sign in with your new password.
                  </p>
                </div>
                <div className="flex flex-col gap-3 pt-1">
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center gap-2 size-full sm:auto bg-navy-900 hover:bg-navy-800 text-white font-semibold rounded-md px-4 py-2.5 text-sm sm:text-base"
                  >
                    <ArrowLeft className="h-4 w-4" /> Sign in
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </PageLayout>
      </div>
    )
  }

  return (
    <div className="bg-background text-slate-900 pb-20">
      <PageLayout>
        <PageHeader
          eyebrow="Account Recovery"
          title="Reset Your Password."
          description="Enter a new password for your IDPPAG Academy account."
        />

        <section className="container mx-auto px-5 sm:px-8 lg:px-10 pt-10 space-y-10 animate-slide-up">
          <MockIndicator
            message="Preview mode — connected to Supabase only when a project is linked."
            forceShow
          />

          <div className="max-w-md mx-auto">
            <div className="rounded-2xl border border-slate-200 border-t-4 border-t-gold-500 bg-white p-6 sm:p-8 shadow-lg space-y-5 animate-slide-up">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                  <Lock className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-navy-900">Set a new password</h2>
                  <p className="text-xs text-slate-500">Your new password will apply to your student account.</p>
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

              {!hasRecoverySession && !error && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
                  <span className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                    Unable to verify this reset link. It may have expired or already been used. Please request a new one.
                  </span>
                </div>
              )}

              {hasRecoverySession && (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <Input
                    label="New password"
                    type="password"
                    passwordToggle
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                  <Input
                    label="Confirm new password"
                    type="password"
                    passwordToggle
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />

                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex h-1 w-32 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full ${passwordBarColor(newPassword)}`}
                        style={{
                          width: `${Math.min(
                            (passwordStrength(newPassword).score / 5) * 100,
                            100,
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-600">
                      {passwordStrength(newPassword).label}
                    </span>
                  </div>
                  <ul className="mt-2 text-xs text-slate-500 space-y-1 list-disc list-inside">
                    <li>Minimum 8 characters</li>
                    <li>At least one uppercase letter</li>
                    <li>At least one lowercase letter</li>
                    <li>At least one number</li>
                    <li>At least one special character</li>
                  </ul>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-navy-900 hover:bg-navy-800 text-white font-semibold gap-2"
                  >
                    {loading ? 'Updating…' : 'Update Password'}
                  </Button>
                </form>
              )}

              <div className="border-t border-slate-100 pt-4 text-center space-y-2 text-sm text-slate-600">
                <p>
                  Remember your password?{' '}
                  <Link
                    to="/login"
                    className="font-semibold text-navy-900 hover:text-warm-700 underline underline-offset-4"
                  >
                    Sign in
                  </Link>
                </p>
                <p>
                  Need a new reset link?{' '}
                  <Link
                    to="/forgot-password"
                    className="font-semibold text-navy-900 hover:text-warm-700 underline underline-offset-4"
                  >
                    Request one
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </section>
      </PageLayout>
    </div>
  )
}
