// Phase 4: Registration, profiles, applications and enrolment foundation
//
// Password reset request page. Sends a reset link via Supabase auth when
// configured; preview mode labels the form clearly.

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { resetPassword } from '@/lib/auth'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      setSubmitting(true)
      await resetPassword(email)
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-12">
      <SEO title="Forgot password" description="Reset your IDPPAG Academy password." />
      <MockIndicator message="Preview mode — password reset is not connected to a Supabase backend." />

      <section className="py-12">
        <div className="container px-4">
          <div className="max-w-md mx-auto">
            {sent ? (
              <>
                <h1 className="text-2xl font-semibold text-slate-900 mb-6">Reset email sent</h1>
                <p className="text-slate-600 mb-6">
                  If an account exists for this address, you&rsquo;ll receive a password reset link.
                </p>
                <Button type="button" onClick={() => navigate('/login')} size="lg" className="w-full">
                  Back to sign in
                </Button>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-semibold text-slate-900 mb-6">Forgot password</h1>
                <p className="text-slate-600 mb-6">
                  Enter your email address and we&rsquo;ll send a reset link.
                </p>

                {error && (
                  <div className="mb-6 rounded-md bg-errorLight border border-error/20 px-3 py-2 text-sm text-error">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <Input
                    label="Email address"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Button type="submit" size="lg" disabled={submitting} className="w-full">
                    {submitting ? 'Sending…' : 'Send reset link'}
                  </Button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-600">
                  Remember your password?{' '}
                  <Link to="/login" className="text-warm-600 hover:underline font-medium">
                    Sign in
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
