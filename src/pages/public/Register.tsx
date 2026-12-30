
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  UserPlus,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { signUp } from '@/lib/auth'
import { PageHeader, PageLayout } from '@/components/layouts'

export function RegisterPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim().toLowerCase()

    if (!trimmedName) {
      setError('Please enter your full name.')
      return
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Your passwords do not match. Please check and try again.')
      return
    }

    try {
      setSubmitting(true)

      await signUp({
        email: trimmedEmail,
        password,
        fullName: trimmedName,
      })

      navigate('/login', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not create your account. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background pb-20 text-slate-900">
      <SEO
        title="Create an Account | IDPPAG Academy"
        description="Create your IDPPAG Academy student account to access your profile, submit programme applications and follow your enrolment."
      />

      <PageLayout>
        <PageHeader
          eyebrow="Student Onboarding · Step 1 of 2"
          title="Create your student account"
          description="Start your learning journey with IDPPAG Academy. Register your account before completing your student profile and applying for a programme."
        />

        <main className="container mx-auto space-y-8 px-5 pt-8 sm:px-8 lg:px-10 lg:pt-10">
          <MockIndicator message="Preview mode — account registration requires a configured live authentication backend." />

          <div className="mx-auto max-w-xl">
            {/* Progress */}
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-warm-700">
                  Student onboarding
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Create your account to get started.
                </p>
              </div>

              <span className="text-sm font-bold tabular-nums text-navy-900">
                1 of 2
              </span>
            </div>

            <div className="mb-7 h-1.5 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full w-1/2 rounded-full bg-gold-500" />
            </div>

            {/* Registration card */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                    <UserPlus className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="font-bold text-navy-900">
                      Student registration
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Enter your details to create an account.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span className="leading-6">{error}</span>
                  </div>
                )}

                <form
                  onSubmit={handleSubmit}
                  className="space-y-5"
                  noValidate
                >
                  <Input
                    label="Full name"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    helperText="Use the name you want associated with your student record."
                    required
                  />

                  <Input
                    label="Email address"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    helperText="Use an email address you can access."
                    required
                  />

                  <Input
                    label="Password"
                    type="password"
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    helperText="Use at least 8 characters."
                    required
                    passwordToggle
                  />

                  <Input
                    label="Confirm password"
                    type="password"
                    placeholder="Enter your password again"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    passwordToggle
                  />

                  <div className="border-t border-slate-100 pt-5">
                    <Button
                      type="submit"
                      size="lg"
                      disabled={submitting}
                      className="w-full gap-2 bg-gold-500 font-bold text-navy-900 hover:bg-[#E1C779]"
                    >
                      {submitting ? 'Creating your account...' : 'Create account'}
                      {!submitting && <ArrowRight className="h-4 w-4" />}
                    </Button>

                    <p className="mt-3 text-center text-xs leading-5 text-slate-500">
                      Your account details will be used to establish
                      your student identity.
                    </p>
                  </div>
                </form>

                {/* Existing account */}
                <div className="border-t border-slate-100 pt-5 text-center">
                  <p className="text-sm text-slate-600">
                    Already have an account?{' '}
                    <Link
                      to="/login"
                      className="font-bold text-navy-900 underline decoration-gold-500 underline-offset-4 transition-colors hover:text-warm-700"
                    >
                      Sign in
                    </Link>
                  </p>
                </div>
              </div>
            </section>

            {/* Terms */}
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs leading-6 text-slate-600">
                By creating an account, you acknowledge that you have
                reviewed our{' '}
                <Link
                  to="/terms"
                  className="font-semibold text-navy-900 underline underline-offset-2 hover:text-warm-700"
                >
                  Terms of Use
                </Link>{' '}
                and{' '}
                <Link
                  to="/privacy-notice"
                  className="font-semibold text-navy-900 underline underline-offset-2 hover:text-warm-700"
                >
                  Privacy Notice
                </Link>
                .
              </p>
            </div>

            {/* Next steps */}
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-navy-900">
                  <ShieldCheck className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-bold text-navy-900">
                    What happens next?
                  </h2>
                  <p className="text-xs text-slate-500">
                    Two simple steps to get started.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-warm-700" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Create your account
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Register using your name, email and password.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-gold-500 text-[9px] font-bold text-navy-900">
                    2
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Complete your student profile
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Confirm your details before proceeding to programme applications.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-xs text-slate-500">
                  Account creation is not programme enrolment.
                </span>

                <Link
                  to="/admissions"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 transition-colors hover:text-warm-700"
                >
                  Admissions information
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>

            <p className="mt-6 text-center text-xs leading-6 text-slate-500">
              Need assistance?{' '}
              <Link
                to="/contact"
                className="font-semibold text-navy-900 hover:text-warm-700"
              >
                Contact the Academy
              </Link>
            </p>
          </div>
        </main>
      </PageLayout>
    </div>
  )
}
