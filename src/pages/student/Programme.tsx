import * as React from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FolderOpen,
  GraduationCap,
  Layers,
  RotateCcw,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/components/auth/AuthProvider'
import { getEnrolledCourses } from '@/lib/data'
import { supabase } from '@/lib/supabase'
import { PageHeader, PageLayout } from '@/components/layouts'
import { Card } from '@/components/ui/Card'

type TrackFilter = 'all' | 'in_progress' | 'completed'

interface ProgrammeSummary {
  title: string
  cohortLabel: string
  status: string
  enrolledAt: string | null
  targetCompletionAt: string | null
}

interface EnrolledTrack {
  id: string
  title: string
  slug: string
  description: string | null
  moduleCount: number
  progressPct: number
}

const FILTER_LABELS: Record<TrackFilter, string> = {
  all: 'All tracks',
  in_progress: 'In progress',
  completed: 'Completed',
}

function formatDate(value: string | null): string {
  if (!value) return 'Scheduled'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value.slice(0, 10)
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

export function StudentProgrammePage() {
  const { user } = useAuth()
  const profileId = (user?.id ?? 'profile-1') as string

  const [programme, setProgramme] = React.useState<ProgrammeSummary>({
    title: 'IDPPAG Academy Programme',
    cohortLabel: 'Active Cohort',
    status: 'Enrolled',
    enrolledAt: null,
    targetCompletionAt: null,
  })
  const [tracks, setTracks] = React.useState<EnrolledTrack[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<TrackFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')

  const loadProgramme = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const { courses } = await getEnrolledCourses(profileId)
      setTracks(
        courses.map((entry) => ({
          id: entry.course.id,
          title: entry.course.title,
          slug: entry.course.slug,
          description: entry.course.description,
          moduleCount: entry.modules.length,
          progressPct: Math.min(100, Math.max(0, entry.progress?.progress_pct ?? 0)),
        })),
      )

      if (supabase && user?.id) {
        const { data, error: queryError } = await supabase
          .from('enrolments')
          .select('enrolment_reference, status, enrolled_at')
          .eq('student_id', user.id)
          .order('enrolled_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (!queryError && data) {
          const row = data as Record<string, unknown>
          setProgramme({
            title: row.enrolment_reference
              ? String(row.enrolment_reference)
              : 'IDPPAG Academy Programme',
            cohortLabel: 'Active Cohort',
            status: row.status ? String(row.status) : 'Enrolled',
            enrolledAt: row.enrolled_at ? String(row.enrolled_at) : null,
            targetCompletionAt: null,
          })
        }
      }
    } catch {
      setError('Unable to load your programme details right now.')
    } finally {
      setLoading(false)
    }
  }, [profileId, user?.id])

  React.useEffect(() => {
    void loadProgramme()
  }, [loadProgramme])

  const completedTracks = tracks.filter((t) => t.progressPct >= 100).length
  const totalModules = tracks.reduce((sum, t) => sum + t.moduleCount, 0)
  const overallPct =
    tracks.length > 0
      ? Math.round(tracks.reduce((sum, t) => sum + t.progressPct, 0) / tracks.length)
      : 0

  const filteredTracks = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return tracks.filter((track) => {
      const isComplete = track.progressPct >= 100
      if (filter === 'completed' && !isComplete) return false
      if (filter === 'in_progress' && isComplete) return false
      if (!q) return true
      return (
        track.title.toLowerCase().includes(q) ||
        (track.description ?? '').toLowerCase().includes(q)
      )
    })
  }, [tracks, filter, searchQuery])

  return (
    <PageLayout>
      <PageHeader
        eyebrow={programme.cohortLabel}
        title={programme.title}
        description="Your enrolled programme standing, curriculum tracks, and completion progress."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm capitalize">
              <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden="true" />
              <span className="font-semibold">{programme.status}</span>
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <GraduationCap className="h-3.5 w-3.5 text-navy-900" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{overallPct}%</span>
              <span className="text-slate-600">complete</span>
            </span>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Header progress bar */}
        <div className="border-t border-slate-100 pt-4">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Calendar className="h-3.5 w-3.5 text-warm-600" />
              Enrolled: {formatDate(programme.enrolledAt)} · Target:{' '}
              {formatDate(programme.targetCompletionAt)}
            </span>
            <span className="font-semibold tabular-nums text-navy-900">
              {completedTracks} / {tracks.length} tracks complete
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-gold-500 transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <section className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white p-5 sm:p-6 mt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">Programme unavailable</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button type="button" onClick={() => void loadProgramme()} variant="outline">
                <RotateCcw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          </section>
        )}

        {/* Requirements Grid */}
        <section aria-label="Completion requirements" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-6">
          <Link
            to="/student/learning"
            className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-navy-900/40"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
              <span>Curriculum</span>
              <BookOpen className="h-4 w-4 text-navy-900" />
            </div>
            <p className="mt-3 text-base font-semibold text-navy-900">Learning Centre</p>
            <p className="mt-1 text-xs text-slate-500">{totalModules} structured modules</p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy-900 group-hover:underline">
              Open syllabus <ArrowRight className="h-3.5 w-3.5 text-warm-600" />
            </span>
          </Link>

          <Link
            to="/student/assessments"
            className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-navy-900/40"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
              <span>Evaluation</span>
              <ClipboardCheck className="h-4 w-4 text-navy-900" />
            </div>
            <p className="mt-3 text-base font-semibold text-navy-900">Module Assessments</p>
            <p className="mt-1 text-xs text-slate-500">Pass threshold verification</p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy-900 group-hover:underline">
              View assessments <ArrowRight className="h-3.5 w-3.5 text-warm-600" />
            </span>
          </Link>

          <Link
            to="/student/assignments"
            className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-navy-900/40"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
              <span>Coursework</span>
              <FolderOpen className="h-4 w-4 text-navy-900" />
            </div>
            <p className="mt-3 text-base font-semibold text-navy-900">Assignment Centre</p>
            <p className="mt-1 text-xs text-slate-500">Submissions &amp; faculty feedback</p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy-900 group-hover:underline">
              Go to submissions <ArrowRight className="h-3.5 w-3.5 text-warm-600" />
            </span>
          </Link>

          <Link
            to="/student/certificates"
            className="group rounded-xl border border-slate-200 border-t-2 border-t-gold-500 bg-white p-5 transition-colors hover:border-navy-900/40"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
              <span>Credential</span>
              <Award className="h-4 w-4 text-navy-900" />
            </div>
            <p className="mt-3 text-base font-semibold text-navy-900">Certificates</p>
            <p className="mt-1 text-xs text-slate-500">Graduation &amp; verification</p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy-900 group-hover:underline">
              Inspect records <ArrowRight className="h-3.5 w-3.5 text-warm-600" />
            </span>
          </Link>
        </section>

        {/* Toolbar */}
        <section
          aria-label="Filter programme tracks"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 mt-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex items-center gap-1.5 border-b border-slate-200 pb-2 lg:border-b-0 lg:pb-0 w-full"
              role="tablist"
              aria-label="Track completion status"
            >
              {(Object.keys(FILTER_LABELS) as TrackFilter[]).map((key) => {
                const activeTab = filter === key
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab}
                    onClick={() => setFilter(key)}
                    className={`
                      inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 mr-2
                      ${activeTab
                        ? 'border-navy-900 bg-navy-900 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900'
                      }
                    `}
                  >
                    {FILTER_LABELS[key]}
                  </button>
                )
              })}
            </div>

            <label className="relative block w-full min-w-0 sm:w-64 flex items-center justify-end">
              <span className="sr-only">Search</span>
              {/* <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/10 text-slate-400"
                aria-hidden="true"
              /> */}
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search programme tracks..."
                aria-label="Search programme tracks"
                className="h-11 w-2/3 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-warm-500 focus:bg-white focus:ring-2 focus:ring-warm-500/15"
              />
            </label>
          </div>
        </section>

        {/* Loading */}
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-6">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="h-52 animate-pulse rounded-lg border border-slate-200 bg-white p-6" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredTracks.length === 0 && (
          <Card className="p-12 text-center mt-6">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900 p-3 w-fit">
              <GraduationCap className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              {tracks.length === 0 ? 'No programme tracks assigned yet' : 'No matching tracks'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {tracks.length === 0
                ? 'Your enrolled curriculum tracks will appear here once cohort registration is finalized.'
                : 'Clear your search query or switch back to All tracks.'}
            </p>
            {tracks.length > 0 && (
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
          </Card>
        )}

        {/* Tracks Grid */}
        {!loading && !error && filteredTracks.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-6">
            {filteredTracks.map((track) => {
              const isComplete = track.progressPct >= 100
              return (
                <article
                  key={track.id}
                  className={`flex h-full flex-col justify-between rounded-xl border bg-white p-6 transition-colors ${
                    isComplete
                      ? 'border-slate-200 border-t-2 border-t-gold-500'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                          isComplete
                            ? 'bg-navy-900 text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-600'
                        }`}
                      >
                        {isComplete ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 text-gold-500" />
                            Complete
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3 text-warm-600" />
                            In progress
                          </>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Layers className="h-3.5 w-3.5 text-warm-600" />
                        {track.moduleCount}
                      </span>
                    </div>

                    <h2 className="mt-3 text-base font-semibold text-navy-900">{track.title}</h2>
                    {track.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">
                        {track.description}
                      </p>
                    )}

                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="text-slate-500">Track progress</span>
                        <span className="font-semibold tabular-nums text-navy-900">
                          {track.progressPct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full bg-gold-500 transition-all duration-300"
                          style={{ width: `${track.progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Link
                      to={`/student/courses/${track.slug}/lessons`}
                      className={`w-full ${
                        isComplete
                          ? 'bg-slate-200 text-slate-900 hover:bg-slate-300'
                          : 'bg-navy-900 text-white hover:bg-navy-800'
                      } inline-flex items-center justify-center rounded-md h-10 px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2`}
                    >
                      {isComplete ? 'Review track' : 'Open lessons'}
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </PageLayout>
  )
}
