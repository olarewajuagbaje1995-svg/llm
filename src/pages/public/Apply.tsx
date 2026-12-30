
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  FileText,
  GraduationCap,
  ShieldCheck,
  UserRoundCheck,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { supabase, isSupabaseReady } from '@/lib/supabase'
import { useAuth } from '@/components/auth/AuthProvider'
import { PageHeader, PageLayout } from '@/components/layouts'

interface CohortOption {
  id: string
  name?: string | null
  title?: string | null
  start_date?: string | null
  status?: string | null
}

const PROGRAMME_LABELS: Record<string, string> = {
  'data-protection-privacy': 'Data Protection & Privacy (NDPA & UK GDPR)',
  'ai-governance': 'AI Governance & Risk Assurance',
  'cybersecurity-grc': 'Cybersecurity & GRC',
}

const APPLICATION_GUIDANCE = [
  {
    icon: UserRoundCheck,
    title: 'Application review',
    description:
      'Your submitted application is reviewed before it is converted into an enrolment.',
  },
  {
    icon: CalendarDays,
    title: 'Cohort scheduling',
    description:
      'Accepted applicants receive their cohort timetable and fixed 30-day learning schedule.',
  },
  {
    icon: ShieldCheck,
    title: 'Academic verification',
    description:
      'Programme completion is subject to assessments, portfolio work and final human review.',
  },
]

export function ApplyPage() {
  const { programmeId } = useParams<{ programmeId: string }>()

  const [cohorts, setCohorts] = useState<CohortOption[]>([])
  const [cohortId, setCohortId] = useState('')
  const [personalStatement, setPersonalStatement] = useState('')
  const [cvUrl, setCvUrl] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { user } = useAuth()
  const navigate = useNavigate()

  const programmeTitle =
    (programmeId && PROGRAMME_LABELS[programmeId]) ||
    (programmeId
      ? programmeId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : 'Programme')

  useEffect(() => {
    let active = true

    async function loadCohorts() {
      if (!isSupabaseReady || !programmeId || !supabase) return

      try {
        const { data, error: cohortError } = await supabase
          .from('cohorts')
          .select('id, name, title, start_date, status')
          .eq('programme_id', programmeId)
          .order('start_date', { ascending: true })

        if (!active || cohortError) return

        const rows = (data as CohortOption[]) ?? []

        setCohorts(rows)

        if (rows.length > 0) {
          setCohortId((prev) => prev || rows[0].id)
        }
      } catch {
        // Fallback to manual cohort input
      }
    }

    void loadCohorts()

    return () => {
      active = false
    }
  }, [programmeId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!user) {
      setError('You must be signed in to submit an application.')
      return
    }

    if (!programmeId) {
      setError('No programme selected. Choose a track from Programmes first.')
      return
    }

    try {
      setSubmitting(true)

      if (isSupabaseReady && supabase) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', user.id)
          .single()

        const profileRow = profile as { id: string } | null

        if (!profileRow) {
          throw new Error(
            'Profile not found. Complete your student profile before applying.',
          )
        }

        const { error: insertError } = await (supabase as any)
          .from('applications')
          .insert({
            profile_id: profileRow.id,
            programme_id: programmeId,
            cohort_id: cohortId.trim() || null,
            personal_statement: personalStatement.trim() || null,
            cv_url: cvUrl.trim() || null,
          })

        if (insertError) throw insertError
      }

      navigate('/student/applications', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Application submission failed. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] pb-16 text-[#101D35]">
      <SEO
        title={`Apply — ${programmeTitle} | IDPPAG Academy`}
        description="Submit an application to an IDPPAG Academy cohort programme."
      />

      <PageLayout>
        {/* PAGE HEADER */}
        <PageHeader
          eyebrow="ADMISSIONS / APPLICATION"
          title="Your application starts here."
          description={`Complete your application for ${programmeTitle}. Provide the relevant information below so your application can be reviewed for an upcoming learning cohort.`}
          actions={
            <Link to="/programmes">
              <Button
                size="sm"
                variant="outline"
                className="gap-2 border-[#CBD2DC] bg-white text-[#101D35] hover:bg-[#F1F3F6]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to programmes
              </Button>
            </Link>
          }
        />

        <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pt-10 sm:px-6 sm:pt-12 lg:px-8">

          <MockIndicator message="Preview mode — applications are not connected to a live Supabase backend unless configured." />

          {/* APPLICATION INTRODUCTION */}
          <section className="overflow-hidden rounded-2xl border border-[#E3E7ED] bg-white shadow-sm">
            <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#101D35] text-[#DCC47F]">
                  <GraduationCap className="h-6 w-6" />
                </div>

                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#A88432]">
                    PROGRAMME APPLICATION
                  </span>

                  <h2 className="mt-1 text-lg font-bold leading-snug text-[#101D35] sm:text-xl">
                    {programmeTitle}
                  </h2>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                    Submit your details for consideration in the selected
                    programme and cohort.
                  </p>
                </div>
              </div>

              <span className="inline-flex w-fit shrink-0 items-center rounded-lg border border-[#E3E7ED] bg-[#F6F7F8] px-3 py-2 font-mono text-[11px] font-semibold text-slate-600">
                {programmeId || 'UNSELECTED'}
              </span>
            </div>

            <div className="grid border-t border-[#E3E7ED] bg-[#F8F9FA] sm:grid-cols-3">
              {APPLICATION_GUIDANCE.map((item, index) => {
                const Icon = item.icon

                return (
                  <div
                    key={item.title}
                    className={`p-5 sm:p-6 ${
                      index !== 0
                        ? 'border-t border-[#E3E7ED] sm:border-l sm:border-t-0'
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-[#A88432]" />
                      <h3 className="text-sm font-bold text-[#101D35]">
                        {item.title}
                      </h3>
                    </div>

                    <p className="mt-2 text-xs leading-6 text-slate-500">
                      {item.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>

          {/* MAIN APPLICATION AREA */}
          <div className="grid items-start gap-6 lg:grid-cols-12">

            {/* APPLICATION FORM */}
            <section className="min-w-0 lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-[#E3E7ED] bg-white shadow-sm">

                {/* FORM HEADER */}
                <div className="border-b border-[#E3E7ED] p-5 sm:p-7">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F3F6] text-[#263750]">
                      <FileText className="h-5 w-5" />
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#A88432]">
                        CANDIDATE SUBMISSION
                      </p>

                      <h2 className="mt-1 text-lg font-bold text-[#101D35]">
                        Application information
                      </h2>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-7 text-slate-500">
                    Complete the fields below. Optional information can
                    help the admissions team better understand your
                    professional background.
                  </p>
                </div>

                <div className="p-5 sm:p-7">

                  {/* AUTHENTICATION NOTICE */}
                  {!user && (
                    <div className="mb-6 flex flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />

                        <div>
                          <p className="text-sm font-bold text-[#101D35]">
                            Sign in required
                          </p>

                          <p className="mt-1 text-xs leading-6 text-slate-600">
                            Your application is linked to your student
                            profile. Sign in before submitting.
                          </p>
                        </div>
                      </div>

                      <Link to="/login" className="shrink-0">
                        <Button
                          size="sm"
                          className="w-full gap-2 bg-[#101D35] text-white hover:bg-[#263750] sm:w-auto"
                        >
                          Sign in
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  )}

                  {/* ERROR MESSAGE */}
                  {error && (
                    <div
                      role="alert"
                      className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-800"
                    >
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                      <span className="leading-6">{error}</span>
                    </div>
                  )}

                  <form
                    onSubmit={handleSubmit}
                    className="space-y-7"
                    noValidate
                  >

                    {/* COHORT */}
                    <div>
                      <div className="mb-3">
                        <label
                          htmlFor="cohort-select"
                          className="text-sm font-bold text-[#101D35]"
                        >
                          Select your cohort
                        </label>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Choose an available intake for this programme.
                        </p>
                      </div>

                      {cohorts.length > 0 ? (
                        <div className="relative">
                          <select
                            id="cohort-select"
                            value={cohortId}
                            onChange={(e) => setCohortId(e.target.value)}
                            className="min-h-12 w-full appearance-none rounded-xl border border-[#DCE2E9] bg-white px-4 py-3 pr-10 text-sm text-slate-800 outline-none transition focus:border-[#A88432] focus:ring-2 focus:ring-[#C6A34A]/20"
                          >
                            <option value="">
                              Select an available cohort (optional)
                            </option>

                            {cohorts.map((cohort) => (
                              <option key={cohort.id} value={cohort.id}>
                                {cohort.title || cohort.name || cohort.id}
                                {cohort.start_date
                                  ? ` — Starts ${cohort.start_date}`
                                  : ''}
                              </option>
                            ))}
                          </select>

                          <ArrowRight className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 rotate-90 text-slate-400" />
                        </div>
                      ) : (
                        <Input
                          label="Cohort ID (optional)"
                          placeholder="Enter cohort ID or leave blank for auto-assignment"
                          value={cohortId}
                          onChange={(e) => setCohortId(e.target.value)}
                          helperText="Assigned cohorts follow a fixed 30-day schedule with compulsory deadlines."
                        />
                      )}
                    </div>

                    <div className="border-t border-[#EDF0F3]" />

                    {/* PERSONAL STATEMENT */}
                    <div>
                      <div className="mb-3">
                        <label className="text-sm font-bold text-[#101D35]">
                          Personal statement
                        </label>

                        <span className="ml-2 text-xs font-medium text-slate-400">
                          Optional
                        </span>

                        <p className="mt-1 text-xs leading-6 text-slate-500">
                          Tell us about your background and what you
                          hope to achieve through this programme.
                        </p>
                      </div>

                      <Textarea
                        label=""
                        placeholder="Describe your professional experience, relevant interests, and why you want to join this programme..."
                        value={personalStatement}
                        onChange={(e) => setPersonalStatement(e.target.value)}
                        helperText="You may include relevant experience in governance, compliance, technology, risk management or related fields."
                      />
                    </div>

                    <div className="border-t border-[#EDF0F3]" />

                    {/* CV URL */}
                    <div>
                      <div className="mb-3">
                        <label className="text-sm font-bold text-[#101D35]">
                          CV / Résumé link
                        </label>

                        <span className="ml-2 text-xs font-medium text-slate-400">
                          Optional
                        </span>

                        <p className="mt-1 text-xs leading-6 text-slate-500">
                          Share a link to your professional CV or portfolio.
                        </p>
                      </div>

                      <Input
                        label=""
                        placeholder="https://example.com/your-cv.pdf"
                        value={cvUrl}
                        onChange={(e) => setCvUrl(e.target.value)}
                        helperText="Use an accessible public or shared link to your CV, LinkedIn profile or portfolio."
                      />
                    </div>

                    {/* SUBMIT */}
                    <div className="border-t border-[#EDF0F3] pt-6">
                      <Button
                        type="submit"
                        size="lg"
                        disabled={submitting || !user}
                        className="w-full gap-2 bg-[#C6A34A] font-bold text-[#101D35] shadow-sm transition hover:bg-[#DCC47F] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submitting
                          ? 'Submitting application...'
                          : 'Submit application'}

                        {!submitting && (
                          <ArrowRight className="h-4 w-4" />
                        )}
                      </Button>

                      <p className="mt-3 text-center text-xs leading-6 text-slate-400">
                        Please review your information before submitting.
                      </p>
                    </div>
                  </form>
                </div>
              </div>
            </section>

            {/* RIGHT GUIDANCE PANEL */}
            <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-5">

              {/* ADMISSION GUIDANCE */}
              <section className="overflow-hidden rounded-2xl bg-[#101D35] text-white shadow-sm">
                <div className="border-b border-white/10 p-5 sm:p-7">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6A34A]/15 text-[#DCC47F]">
                      <GraduationCap className="h-5 w-5" />
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#DCC47F]">
                        ADMISSION GUIDANCE
                      </p>

                      <h3 className="mt-1 text-lg font-bold">
                        Application & enrolment
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 p-5 sm:p-7">
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      What happens after submission?
                    </h4>

                    <p className="mt-2 text-sm leading-7 text-slate-300">
                      Your application is reviewed before an enrolment
                      decision. Acceptance, payment verification and
                      cohort allocation are separate stages.
                    </p>
                  </div>

                  <div className="space-y-5">
                    {APPLICATION_GUIDANCE.map((item, index) => {
                      const Icon = item.icon

                      return (
                        <div key={item.title} className="flex gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#DCC47F]">
                            <Icon className="h-4 w-4" />
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-white">
                              {String(index + 1).padStart(2, '0')}. {item.title}
                            </p>

                            <p className="mt-1 text-xs leading-6 text-slate-300">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="border-t border-white/10 pt-5">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#DCC47F]" />

                      <p className="text-xs leading-6 text-slate-300">
                        Certification requires successful completion
                        of the applicable scenario assessment, portfolio
                        requirements and human final-project review.
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  to="/student/applications"
                  className="flex items-center justify-between border-t border-white/10 bg-white/[0.04] px-5 py-5 transition-colors hover:bg-white/[0.08] sm:px-7"
                >
                  <span className="flex items-center gap-3 text-sm font-medium text-slate-200">
                    <FileText className="h-4 w-4 text-[#DCC47F]" />
                    Track existing applications
                  </span>

                  <ArrowUpRight className="h-4 w-4 text-[#DCC47F]" />
                </Link>
              </section>

              {/* SUPPORT CARD */}
              <section className="rounded-2xl border border-[#E3E7ED] bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F3F6] text-[#263750]">
                    <UserRoundCheck className="h-5 w-5" />
                  </div>

                  <h3 className="text-base font-bold text-[#101D35]">
                    Need admissions guidance?
                  </h3>
                </div>

                <p className="mt-4 text-sm leading-7 text-slate-500">
                  Review the admission requirements or contact the
                  appropriate support channel if you need clarification
                  before submitting your application.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#EDF0F3] pt-5">
                  <Link
                    to="/admissions"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#263750] transition-colors hover:text-[#A88432]"
                  >
                    Admissions information
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>

                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#263750] transition-colors hover:text-[#A88432]"
                  >
                    Contact support
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </section>

              {/* PRIVACY NOTE */}
              <div className="flex items-start gap-3 rounded-xl border border-[#E3E7ED] bg-[#F1F3F6] p-4">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#64748B]" />

                <p className="text-xs leading-6 text-slate-600">
                  Provide accurate information in your application.
                  Your submitted details are handled according to the
                  institution's applicable privacy and data protection
                  procedures.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </PageLayout>
    </div>
  )
}

export default ApplyPage
