
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  LockKeyhole,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'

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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      setError('Please enter your email address.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (!password) {
      setError('Please enter your password.')
      return
    }

    try {
      setSubmitting(true)

      await signInWithPassword(trimmedEmail, password)

      navigate('/student', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please check your details and try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen overflow-x-clip bg-white text-[#152238]">
      <SEO
        title="Student Login | IDPPAG Academy"
        description="Sign in to IDPPAG Academy to access your programme, learning modules, assessments, portfolio and certificates."
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#F5F3EE]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-0 h-full w-[48%] bg-[#EAE5D9] opacity-70"
          style={{
            clipPath: 'polygon(30% 0, 100% 0, 100% 100%, 0 100%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <div className="max-w-3xl">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#9A792B]">
              IDPPAG Student Portal
            </p>

            <h1 className="font-serif text-4xl font-medium leading-tight tracking-tight text-[#101D35] sm:text-5xl lg:text-6xl">
              Welcome back.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
              Sign in to continue your learning journey, access your enrolled
              programme and stay on track with your professional development.
            </p>
          </div>
        </div>
      </section>

      {/* Login section */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
        <div className="mx-auto max-w-5xl">

          <MockIndicator message="Preview mode — sign-in requires a configured authentication backend." />

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_0.8fr]">

            {/* Login card */}
            <section className="border border-slate-200 bg-white shadow-sm">

              <div className="h-1 w-full bg-[#C6A34A]" />

              <div className="p-6 sm:p-9">

                {/* Form heading */}
                <div className="flex items-center gap-4 border-b border-slate-200 pb-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#101D35] text-[#DCC47F]">
                    <LockKeyhole className="h-5 w-5" strokeWidth={1.7} />
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A792B]">
                      Student access
                    </p>

                    <h2 className="mt-1 font-serif text-2xl font-medium text-[#101D35]">
                      Sign in to your account
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Enter your registered account details below.
                    </p>
                  </div>
                </div>

                {/* Error message */}
                {error && (
                  <div
                    role="alert"
                    className="mt-6 flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p className="leading-6">{error}</p>
                  </div>
                )}

                {/* Login form */}
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-7 space-y-6"
                >
                  <div className="space-y-2">
                    <label
                      htmlFor="student-email"
                      className="text-sm font-semibold text-[#101D35]"
                    >
                      Email address
                    </label>

                    <Input
                      id="student-email"
                      type="email"
                      placeholder="Enter your registered email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      autoComplete="email"
                      required
                      disabled={submitting}
                      className="h-12 rounded-md border-slate-300 focus-visible:ring-[#C6A34A]"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="student-password"
                      className="text-sm font-semibold text-[#101D35]"
                    >
                      Password
                    </label>

                    <Input
                      id="student-password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="current-password"
                      required
                      disabled={submitting}
                      passwordToggle
                      className="h-12 rounded-md border-slate-300 focus-visible:ring-[#C6A34A]"
                    />

                    <div className="flex justify-end pt-1">
                      <Link
                        to="/forgot-password"
                        className="text-sm font-medium text-[#9A792B] underline-offset-4 transition-colors hover:text-[#101D35] hover:underline"
                      >
                        Forgot your password?
                      </Link>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={submitting}
                    className="h-12 w-full gap-2 rounded-md bg-[#101D35] font-semibold text-white hover:bg-[#1C3153]"
                  >
                    {submitting ? 'Signing in...' : 'Sign in to your account'}

                    {!submitting && (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </Button>
                </form>

                {/* Account links */}
                <div className="mt-7 space-y-6 border-t border-slate-200 pt-6">

                  <p className="text-center text-sm text-slate-600">
                    New to IDPPAG Academy?{' '}
                    <Link
                      to="/register"
                      className="font-semibold text-[#9A792B] underline-offset-4 hover:text-[#101D35] hover:underline"
                    >
                      Create an account
                    </Link>
                  </p>

                  {/* <div className="flex flex-col gap-3 border border-slate-200 bg-[#F7F8FA] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#101D35]">
                        Academy administrator?
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Use the dedicated administrator portal.
                      </p>
                    </div>

                    <Link
                      to="/admin/login"
                      className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#9A792B] transition-colors hover:text-[#101D35]"
                    >
                      Admin login
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div> */}
                </div>
              </div>
            </section>

            {/* Information panel */}
            <aside className="space-y-5">

              {/* Enrolment information */}
              <section className="border border-slate-200 bg-[#F7F8FA] p-6 sm:p-7">
                <div className="flex h-11 w-11 items-center justify-center bg-[#101D35] text-[#DCC47F]">
                  <UserCheck className="h-5 w-5" strokeWidth={1.7} />
                </div>

                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A792B]">
                  Student information
                </p>

                <h2 className="mt-2 font-serif text-2xl font-medium leading-snug text-[#101D35]">
                  Your learning journey starts with enrolment.
                </h2>

                <p className="mt-4 text-sm leading-7 text-slate-600">
                  Creating an account does not automatically enrol you in a
                  programme. Classroom access follows the Academy's
                  application and verified payment process.
                </p>

                <Link
                  to="/admissions"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
                >
                  Explore admissions
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </section>

              {/* Security information */}
              <section className="border border-slate-200 bg-white p-6 sm:p-7">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-[#9A792B]" strokeWidth={1.7} />

                  <h3 className="text-sm font-semibold text-[#101D35]">
                    Secure student authentication
                  </h3>
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Your student account provides access to your enrolled
                  learning activities and academic records.
                </p>
              </section>

              {/* Help link */}
              <div className="border-t border-slate-200 pt-5">
                <p className="text-sm text-slate-600">
                  Having trouble accessing your account?
                </p>

                <Link
                  to="/contact"
                  className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#9A792B] hover:text-[#101D35]"
                >
                  Contact the Academy
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

            </aside>
          </div>
        </div>
      </section>

      {/* Bottom brand strip */}
      <div className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <p>IDPPAG Academy</p>
          <p>Knowledge, Inclusion and Impact</p>
        </div>
      </div>
    </main>
  )
}
