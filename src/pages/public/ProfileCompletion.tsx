
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase, isSupabaseReady } from '@/lib/supabase'
import { PageHeader, PageLayout } from '@/components/layouts'

export function ProfileCompletionPage() {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [organisation, setOrganisation] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const navigate = useNavigate()

  useEffect(() => {
    let active = true

    async function hydrateUser() {
      if (!isSupabaseReady || !supabase) return

      try {
        const { data, error: userError } = await supabase.auth.getUser()

        if (userError) throw userError

        const user = data.user
        if (!active || !user) return

        const metadata = user.user_metadata

        if (typeof metadata?.full_name === 'string') {
          setFullName((prev) => prev || metadata.full_name)
        }

        if (typeof metadata?.phone === 'string') {
          setPhone((prev) => prev || metadata.phone)
        }

        if (typeof metadata?.organisation === 'string') {
          setOrganisation((prev) => prev || metadata.organisation)
        }
      } catch {
        // Profile fields remain editable if prefill is unavailable.
      }
    }

    void hydrateUser()

    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    const trimmedName = fullName.trim()
    const trimmedPhone = phone.trim()
    const trimmedOrganisation = organisation.trim()

    if (!trimmedName) {
      setError('Please enter your full name.')
      return
    }

    if (!isSupabaseReady || !supabase) {
      setError(
        'Profile saving is currently unavailable because the Academy backend is not configured.'
      )
      return
    }

    try {
      setSubmitting(true)

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError) throw userError

      if (!user) {
        throw new Error('Your session has expired. Please sign in again.')
      }

      // Save the core profile fields.
      const { error: profileError } = await (supabase as any)
        .from('profiles')
        .upsert({
          id: user.id,
          full_name: trimmedName,
          phone: trimmedPhone || null,
          updated_at: new Date().toISOString(),
        })

      if (profileError) throw profileError

      // Store the optional organisation field in auth metadata.
      const { error: metadataError } = await supabase.auth.updateUser({
        data: {
          full_name: trimmedName,
          phone: trimmedPhone || null,
          organisation: trimmedOrganisation || null,
        },
      })

      if (metadataError) throw metadataError

      navigate('/student', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not save your profile. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background pb-20 text-slate-900">
      <SEO
        title="Complete Your Profile | IDPPAG Academy"
        description="Complete your IDPPAG Academy student profile for programme applications and academic records."
      />

      <PageLayout>
        <PageHeader
          eyebrow="Student Onboarding · Step 2 of 2"
          title="Complete your profile"
          description="Confirm your details to help us maintain accurate student records and support your learning journey."
        />

        <main className="container mx-auto space-y-8 px-5 pt-8 sm:px-8 lg:px-10 lg:pt-10">
          <MockIndicator message="Preview mode — profile information will only be saved when the live Academy backend is configured." />

          <div className="mx-auto max-w-xl">
            {/* Progress */}
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-warm-700">
                  Final onboarding step
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Your account is almost ready.
                </p>
              </div>

              <span className="text-sm font-bold tabular-nums text-navy-900">
                2 of 2
              </span>
            </div>

            <div className="mb-7 h-1.5 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full w-full rounded-full bg-gold-500" />
            </div>

            {/* Profile form */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                    <UserCheck className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="font-bold text-navy-900">
                      Student profile details
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Provide your current and accurate information.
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

                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="space-y-2">
                    <Input
                      label="Full name"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      helperText="Use the name you want reflected in your official student records."
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Input
                      label="Phone number"
                      placeholder="+234 800 000 0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      helperText="Optional. May be used for relevant Academy communications."
                    />
                  </div>

                  <div className="space-y-2">
                    <Input
                      label="Organisation or professional role"
                      placeholder="e.g. Compliance Analyst"
                      value={organisation}
                      onChange={(e) => setOrganisation(e.target.value)}
                      helperText="Optional. Helps provide context about your professional background."
                    />
                  </div>

                  <div className="border-t border-slate-100 pt-5">
                    <Button
                      type="submit"
                      size="lg"
                      disabled={submitting}
                      className="w-full gap-2 bg-gold-500 font-bold text-navy-900 hover:bg-[#E1C779]"
                    >
                      {submitting ? 'Saving your profile...' : 'Save and continue'}
                      {!submitting && <ArrowRight className="h-4 w-4" />}
                    </Button>

                    <p className="mt-3 text-center text-xs leading-5 text-slate-500">
                      Your information will be associated with your student account.
                    </p>
                  </div>
                </form>
              </div>
            </section>

            {/* What happens next */}
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-navy-900">
                  <Award className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-bold text-navy-900">
                    What happens next?
                  </h2>
                  <p className="text-xs text-slate-500">
                    Your next steps at the Academy
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-warm-700" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Explore available programmes
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Review programme details and find the right learning path.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-warm-700" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Apply for a cohort
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Submit an application for your preferred programme.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Award className="mt-0.5 h-4 w-4 shrink-0 text-warm-700" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Begin your learning journey
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Access learning activities when the required enrolment
                      conditions have been met.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  to="/programmes"
                  className="text-sm font-semibold text-navy-900 transition-colors hover:text-warm-700"
                >
                  Explore programmes
                </Link>

                <Link
                  to="/student"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 transition-colors hover:text-warm-700"
                >
                  Student portal
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>

            <p className="mt-6 text-center text-xs leading-6 text-slate-500">
              Need help completing your profile?{' '}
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
