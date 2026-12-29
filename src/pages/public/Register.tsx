// Phase 4: Registration, profiles, applications and enrolment foundation
//
// Student registration / sign-up page. Creates a Supabase auth account and
// a linked profile when configured; preview mode labels the form clearly.

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { signUp } from '@/lib/auth'

export function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!fullName.trim()) {
      setError('Full name is required')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    try {
      setSubmitting(true)
      await signUp({ email, password, fullName: fullName.trim() })
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-12">
      <SEO title="Create an account" description="Register as a student at IDPPAG Academy." />
      <MockIndicator message="Preview mode — sign-up is not connected to a Supabase backend." />

      <section className="py-12">
        <div className="container px-4">
          <div className="max-w-md mx-auto">
            <h1 className="text-2xl font-semibold text-slate-900 mb-6">Create an account</h1>
            <p className="text-slate-600 mb-6">
              Register to apply for programmes and track your enrolment.
            </p>

            {error && (
              <div className="mb-6 rounded-md bg-errorLight border border-error/20 px-3 py-2 text-sm text-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label="Full name"
                placeholder="Adaeze Nwosu"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <Input
                label="Email address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                helperText="At least 8 characters"
              />
              <Input
                label="Confirm password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <Button type="submit" size="lg" disabled={submitting} className="w-full">
                {submitting ? 'Creating account…' : 'Create account'}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="text-warm-600 hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
