import * as React from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  FileText,
  RotateCcw,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/components/auth/AuthProvider'
import {
  getAssessments,
  isAssessmentPassed,
  startAssessmentAttempt,
} from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { PageHeader, PageLayout } from '@/components/layouts'

type AssessmentFilter = 'all' | 'pending' | 'passed'

interface AssessmentRow {
  id: string
  title: string
  description: string | null
  pass_threshold_pct: number
  max_attempts: number
  passed: boolean
}

const FILTER_LABELS: Record<AssessmentFilter, string> = {
  all: 'All assessments',
  pending: 'Not passed',
  passed: 'Passed',
}

export function StudentAssessmentsPage() {
  const { user } = useAuth()
  const profileId = (user?.id ?? 'profile-1') as string

  const [assessments, setAssessments] = React.useState<AssessmentRow[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [startingId, setStartingId] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<AssessmentFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')

  const loadAssessments = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const { assessments: data } = await getAssessments()
      const enriched = await Promise.all(
        data.map(async (assessment) => {
          const { passed } = await isAssessmentPassed(profileId, assessment.id)

          return {
            id: assessment.id,
            title: assessment.title,
            description: assessment.description,
            pass_threshold_pct: assessment.pass_threshold_pct,
            max_attempts: assessment.max_attempts,
            passed,
          }
        }),
      )

      setAssessments(enriched)
    } catch {
      setError('Unable to load module assessments right now.')
    } finally {
      setLoading(false)
    }
  }, [profileId])

  React.useEffect(() => {
    void loadAssessments()
  }, [loadAssessments])

  async function handleStart(assessmentId: string) {
    setError(null)
    setStartingId(assessmentId)

    try {
      const { attempt, error: startError } = await startAssessmentAttempt(
        profileId,
        assessmentId,
      )

      if (startError) {
        setError(startError)
        return
      }

      if (attempt) {
        window.location.assign(`/student/assessments/${assessmentId}/attempt`)
      }
    } catch {
      setError('Could not start assessment attempt. Please try again.')
    } finally {
      setStartingId(null)
    }
  }

  const passedCount = assessments.filter((assessment) => assessment.passed).length
  const pendingCount = assessments.length - passedCount

  const filteredAssessments = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return assessments.filter((assessment) => {
      if (filter === 'passed' && !assessment.passed) return false
      if (filter === 'pending' && assessment.passed) return false
      if (!query) return true

      return (
        assessment.title.toLowerCase().includes(query) ||
        (assessment.description ?? '').toLowerCase().includes(query)
      )
    })
  }, [assessments, filter, searchQuery])

  const filterCounts: Record<AssessmentFilter, number> = {
    all: assessments.length,
    pending: pendingCount,
    passed: passedCount,
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Academic progress"
        title="Module assessments"
        description="View your module assessments, check the pass requirements, and continue your learning."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm p-2">
              <Clock3 className="h-4 w-4 text-navy-900" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{pendingCount}</span>
              <span className="text-slate-600">not passed</span>
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm p-2">
              <CheckCircle2 className="h-4 w-4 text-navy-900" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{passedCount}</span>
              <span className="text-slate-600">passed</span>
            </span>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Search and filters */}
        <section
          aria-label="Assessment search and filters"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter assessments by status"
            >
              {(Object.keys(FILTER_LABELS) as AssessmentFilter[]).map((key) => {
                const activeTab = filter === key
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab}
                    onClick={() => setFilter(key)}
                    className={`
                      inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 px-3
                      ${activeTab
                        ? 'border-navy-900 bg-navy-900 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900'
                    }`}
                  >
                    {FILTER_LABELS[key]}
                    <span
                      className={`min-w-5 rounded-md px-1.5 py-0.5 text-center text-[11px] tabular-nums ${
                        activeTab ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {filterCounts[key]}
                    </span>
                  </button>
                )
              })}
            </div>

            <label className="relative block w-full lg:max-w-[400px]">
              <span className="sr-only">Search assessments</span>
              {/* <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pr-2"
                aria-hidden="true"
              /> */}
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search assessments"
                aria-label="Search assessments"
                className="h-11 w-full rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-gold-500 focus:bg-white focus:ring-2 focus:ring-gold-500/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </label>
          </div>
        </section>

        {/* Error state */}
        {error && (
          <section className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white p-5 sm:p-6 mt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">Unable to load assessments</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button type="button" onClick={() => void loadAssessments()} variant="outline">
                <RotateCcw className="h-3.5 w-3.5" />
                Try again
              </Button>
            </div>
          </section>
        )}

        {/* Loading state */}
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 mt-6">
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="min-h-[230px] animate-pulse rounded-xl border border-slate-200 bg-white p-5"
              />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredAssessments.length === 0 && (
          <div className="rounded-xl border border-slate-200 border-dashed bg-white px-6 py-14 text-center sm:py-16 mt-6">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500">
              <FileText className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              {assessments.length === 0 ? 'No assessments available yet' : 'No matching assessments'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {assessments.length === 0
                ? 'Your module assessments will appear here when they are assigned and released.'
                : 'Try another search term or change the status filter to see more assessments.'}
            </p>
            {assessments.length > 0 && (
              <div className="mt-5">
                <Button
                  type="button"
                  onClick={() => {
                    setFilter('all')
                    setSearchQuery('')
                  }}
                  variant="outline"
                >
                  Reset filters
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Assessment list */}
        {!loading && !error && filteredAssessments.length > 0 && (
          <section aria-label="Your assessments" className="mt-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-navy-900">
                Your assessments
              </h2>
              <p className="text-xs text-slate-500">
                Showing <span className="font-semibold tabular-nums text-navy-900">{filteredAssessments.length}</span> of <span className="font-semibold tabular-nums text-navy-900">{assessments.length}</span>
              </p>
            </div>

            <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredAssessments.map((assessment) => {
                const isStarting = startingId === assessment.id

                return (
                  <article
                    key={assessment.id}
                    className="flex min-h-[248px] flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-6 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-slate-500">
                        Module assessment
                      </span>
                      <span
                        className={`inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          assessment.passed
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gold-50 text-gold-700'
                        }`}
                      >
                        {assessment.passed ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-gold-500" />
                        ) : (
                          <Clock3 className="h-3.5 w-3.5 text-warm-600" />
                        )}
                        {assessment.passed ? 'Passed' : 'Not passed'}
                      </span>
                    </div>

                    <div className="mt-5 flex-1">
                      <h3 className="text-base font-semibold leading-6 text-navy-900">
                        {assessment.title}
                      </h3>
                      {assessment.description && (
                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                          {assessment.description}
                        </p>
                      )}
                    </div>

                    <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                      <div>
                        <dt className="text-xs text-slate-500">Pass threshold</dt>
                        <dd className="mt-1 text-sm font-semibold tabular-nums text-navy-900">
                          {assessment.pass_threshold_pct}%
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500">Maximum attempts</dt>
                        <dd className="mt-1 text-sm font-semibold tabular-nums text-navy-900">
                          {assessment.max_attempts}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-5">
                      <Button
                        type="button"
                        onClick={() => void handleStart(assessment.id)}
                        disabled={assessment.passed || isStarting}
                        className={`w-full ${
                          assessment.passed
                            ? 'bg-slate-200 text-slate-900 hover:bg-slate-300'
                            : 'bg-navy-900 text-white hover:bg-navy-800'
                        }`}
                      >
                        {assessment.passed
                          ? 'Assessment completed'
                          : isStarting
                            ? 'Starting assessment…'
                            : 'Start assessment'}
                      </Button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}

        <MockIndicator message="Preview mode — assessment data is mock." />
      </section>
    </PageLayout>
  )
}
