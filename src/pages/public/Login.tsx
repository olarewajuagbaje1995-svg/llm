// Phase 4: Registration, profiles, applications and enrolment foundation
//
// Real student login page. Uses Supabase auth when configured; otherwise
// renders a clearly labelled preview-mode form.

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { signInWithPassword } from '@/lib/auth'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      setSubmitting(true)
      await signInWithPassword(email, password)
      navigate('/student', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-12">
      <SEO title="Student login" description="Sign in to IDPPAG LEARN." />
      <MockIndicator message="Preview mode — sign-in is not connected to a Supabase backend." />

      <section className="py-12">
        <div className="container px-4">
          <div className="max-w-md mx-auto">
            <h1 className="text-2xl font-semibold text-slate-900 mb-6">Student login</h1>
            <p className="text-slate-600 mb-6">
              Sign in to access your programme, assessments, and certificates.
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
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Button type="submit" size="lg" disabled={submitting} className="w-full">
                {submitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Don't have an account?{' '}
              <Link to="/register" className="text-warm-600 hover:underline font-medium">
                Create an account
              </Link>
            </p>
            <p className="text-center text-sm text-slate-500">
              <Link to="/forgot-password" className="text-warm-600 hover:underline">
                Forgot your password?
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
