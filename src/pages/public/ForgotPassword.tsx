
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  MailCheck,
  ShieldCheck,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { resetPassword } from '@/lib/auth'
import { PageHeader, PageLayout } from '@/components/layouts'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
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

    try {
      setSubmitting(true)

      await resetPassword(trimmedEmail)

      setEmail(trimmedEmail)
      setSent(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to send the reset link. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDifferentEmail = () => {
    setSent(false)
    setError('')
    setEmail('')
  }

  return (
    <div className="min-h-screen bg-background pb-16 text-slate-900">
      <SEO
        title="Forgot Password | IDPPAG Academy"
        description="Recover access to your IDPPAG Academy student or administrator account."
      />

      <PageLayout>
        <PageHeader
          eyebrow="Account Security"
          title="Reset your password."
          description="Forgot your password? Enter the email address associated with your account and we'll help you regain access."
        />

        <section className="mx-auto w-full max-w-7xl px-5 pb-8 pt-6 sm:px-8 lg:px-10">
          <MockIndicator message="Preview mode — password recovery requires a configured authentication backend." />

          <div className="mx-auto mt-8 max-w-md">

            {/* Main authentication card */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

              <div className="h-1 w-full bg-gold-500" />

              <div className="p-6 sm:p-8">

                {sent ? (
                  /* Success state */
                  <div className="space-y-6 text-center">

                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-gold-200 bg-gold-50">
                      <MailCheck className="h-8 w-8 text-navy-900" />
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-warm-700">
                        Account recovery
                      </p>

                      <h2 className="text-2xl font-bold text-navy-900">
                        Check your inbox
                      </h2>

                      <p className="text-sm leading-7 text-slate-600">
                        If an account exists for{' '}
                        <span className="break-all font-semibold text-navy-900">
                          {email}
                        </span>
                        , a password reset link will be sent to that address.
                      </p>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" />

                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-navy-900">
                          What happens next?
                        </p>
                        <p className="text-xs leading-6 text-slate-600">
                          Open the email and follow the secure recovery link.
                          Check your spam or junk folder if it doesn't arrive.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-1">
                      <Button
                        type="button"
                        size="lg"
                        onClick={() => navigate('/login')}
                        className="h-12 w-full bg-navy-900 font-semibold text-white hover:bg-navy-800"
                      >
                        Return to student login
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>

                      <button
                        type="button"
                        onClick={handleDifferentEmail}
                        className="text-sm font-semibold text-navy-900 transition-colors hover:text-warm-700"
                      >
                        Try a different email address
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Recovery form */
                  <div className="space-y-6">

                    <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                        <KeyRound className="h-5 w-5" />
                      </div>

                      <div>
                        <h2 className="text-lg font-bold text-navy-900">
                          Account recovery
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                          Request a secure password reset link.
                        </p>
                      </div>
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <p className="leading-6">{error}</p>
                      </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate className="space-y-5">

                      <div className="space-y-2">
                        <label
                          htmlFor="recovery-email"
                          className="text-sm font-semibold text-navy-900"
                        >
                          Email address
                        </label>

                        <Input
                          id="recovery-email"
                          type="email"
                          placeholder="Enter your registered email"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          autoComplete="email"
                          required
                          disabled={submitting}
                          className="h-12 bg-white"
                        />

                        <p className="text-xs leading-5 text-slate-500">
                          Use the email address you registered with at IDPPAG Academy.
                        </p>
                      </div>

                      <Button
                        type="submit"
                        size="lg"
                        disabled={submitting}
                        className="h-12 w-full gap-2 bg-gold-500 font-bold text-navy-900 hover:bg-[#E1C779]"
                      >
                        {submitting ? 'Sending reset link...' : 'Send reset link'}
                        {!submitting && <ArrowRight className="h-4 w-4" />}
                      </Button>
                    </form>

                    <div className="border-t border-slate-100 pt-5">
                      <Link
                        to="/login"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900 transition-colors hover:text-warm-700"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Back to student login
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Admin login */}
            {!sent && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      Academy administrator?
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Access the administrator sign-in page.
                    </p>
                  </div>

                  <Link
                    to="/admin/login"
                    className="shrink-0 text-xs font-bold text-navy-900 hover:text-warm-700"
                  >
                    Admin login
                  </Link>
                </div>
              </div>
            )}

            {/* Support */}
            <div className="mt-5 flex items-start gap-3 px-1">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-warm-700" />

              <div className="min-w-0">
                <p className="text-sm font-semibold text-navy-900">
                  Need additional assistance?
                </p>

                <p className="mt-1 text-xs leading-6 text-slate-500">
                  If you are unable to access your registered email, contact
                  the Academy support team for assistance.
                  {' '}
                  <Link
                    to="/contact"
                    className="font-semibold text-navy-900 underline underline-offset-2 hover:text-warm-700"
                  >
                    Contact support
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
