import * as React from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  PlayCircle,
  RotateCcw,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/components/auth/AuthProvider'
import { getEnrolledCourses } from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { PageHeader, PageLayout } from '@/components/layouts'
import { Card } from '@/components/ui/Card'

type LearningFilter = 'all' | 'in_progress' | 'completed'

interface LearningModuleItem {
  id: string
  title: string
  description: string | null
  position: number
  lessonCount: number
  completedLessons: number
}

interface LearningCourseItem {
  id: string
  title: string
  slug: string
  description: string | null
  progressPct: number
  modules: LearningModuleItem[]
}

const FILTER_LABELS: Record<LearningFilter, string> = {
  all: 'All tracks',
  in_progress: 'In progress',
  completed: 'Completed',
}

export function StudentLearningPage() {
  const { user } = useAuth()
  const profileId = (user?.id ?? 'profile-1') as string

  const [courses, setCourses] = React.useState<LearningCourseItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<LearningFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')

  const loadCurriculum = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { courses: data } = await getEnrolledCourses(profileId)
      const normalized: LearningCourseItem[] = data.map((entry) => {
        const rawModules = (entry.modules ?? []) as unknown as Array<Record<string, unknown>>
        const modules: LearningModuleItem[] = rawModules.map((mod, idx) => {
          const lessons = Array.isArray(mod.lessons)
            ? (mod.lessons as Array<Record<string, unknown>>)
            : []
          const completedLessons = lessons.filter(
            (l) => l.completed === true || String(l.lesson_type ?? '') === 'completed',
          ).length
          return {
            id: String(mod.id ?? `${entry.course.id}-mod-${idx}`),
            title: String(mod.title ?? `Module ${idx + 1}`),
            description: mod.description ? String(mod.description) : null,
            position: typeof mod.position === 'number' ? mod.position : idx + 1,
            lessonCount: lessons.length,
            completedLessons,
          }
        })

        return {
          id: entry.course.id,
          title: entry.course.title,
          slug: entry.course.slug,
          description: entry.course.description,
          progressPct: Math.min(100, Math.max(0, entry.progress?.progress_pct ?? 0)),
          modules: modules.sort((a, b) => a.position - b.position),
        }
      })

      setCourses(normalized)
    } catch {
      setError('Unable to load your learning curriculum right now.')
    } finally {
      setLoading(false)
    }
  }, [profileId])

  React.useEffect(() => {
    void loadCurriculum()
  }, [loadCurriculum])

  const totalModules = courses.reduce((sum, c) => sum + c.modules.length, 0)
  const completedCourses = courses.filter((c) => c.progressPct >= 100).length
  const overallPct =
    courses.length > 0
      ? Math.round(courses.reduce((sum, c) => sum + c.progressPct, 0) / courses.length)
      : 0

  const filteredCourses = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return courses.filter((course) => {
      const isComplete = course.progressPct >= 100
      if (filter === 'completed' && !isComplete) return false
      if (filter === 'in_progress' && isComplete) return false
      if (!q) return true
      return (
        course.title.toLowerCase().includes(q) ||
        (course.description ?? '').toLowerCase().includes(q) ||
        course.modules.some((m) => m.title.toLowerCase().includes(q))
      )
    })
  }, [courses, filter, searchQuery])

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Curriculum Hub"
        title="Learning Centre"
        description="Your course curriculum, structured modules, and lesson completion tracks."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm p-2">
              <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{overallPct}%</span>
              <span className="text-slate-600">overall</span>
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm p-2">
              <Layers className="h-4 w-4 text-navy-900" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{totalModules}</span>
              <span className="text-slate-600">modules</span>
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm p-2">
              <CheckCircle2 className="h-4 w-4 text-navy-900" aria-hidden="true" />
              <span className="font-semibold tabular-nums">
                {completedCourses}/{courses.length}
              </span>
              <span className="text-slate-600">complete</span>
            </span>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Toolbar */}
        <section
          aria-label="Filter learning tracks"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex items-center gap-1.5 border-b border-slate-200 pb-2 lg:border-b-0 lg:pb-0 w-full"
              role="tablist"
              aria-label="Track status"
            >
              {(Object.keys(FILTER_LABELS) as LearningFilter[]).map((key) => {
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
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              /> */}
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search course or module..."
                aria-label="Search learning tracks"
                className="h-11 w-2/3 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-warm-500 focus:bg-white focus:ring-2 focus:ring-warm-500/15"
              />
            </label>
          </div>
        </section>

        {/* Error */}
        {error && (
          <section className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white p-5 sm:p-6 mt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">Curriculum unavailable</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button type="button" onClick={() => void loadCurriculum()} variant="outline">
                <RotateCcw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          </section>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-4 mt-6">
            {[0, 1].map((idx) => (
              <div key={idx} className="h-52 animate-pulse rounded-lg border border-slate-200 bg-white p-6 sm:p-8" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredCourses.length === 0 && (
          <Card className="p-12 text-center mt-6">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900 w-fit p-3">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              {courses.length === 0 ? 'No learning tracks assigned yet' : 'No matching tracks'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {courses.length === 0
                ? 'Your enrolled curriculum modules and lessons will appear here once your cohort opens.'
                : 'Clear your search query or switch back to All tracks.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {courses.length > 0 && (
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
              )}
              <Link to="/student/programme" className="bg-navy-900 text-white hover:bg-navy-800 h-9 px-4 text-xs font-medium p-3 rounded-lg">
                View programme overview
              </Link>
            </div>
          </Card>
        )}

        {/* Curriculum List */}
        {!loading && !error && filteredCourses.length > 0 && (
          <div className="space-y-5 mt-6">
            {filteredCourses.map((course) => {
              const isComplete = course.progressPct >= 100
              return (
                <section
                  key={course.id}
                  className={`rounded-xl border bg-white p-5 sm:p-6 ${
                    isComplete
                      ? 'border-slate-200 border-l-4 border-l-gold-500'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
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
                        <span className="text-slate-500">
                          {course.modules.length} module
                          {course.modules.length !== 1 ? 's' : ''}
                        </span>
                      </div>

                      <h2 className="text-lg font-semibold text-navy-900">{course.title}</h2>
                      {course.description && (
                        <p className="text-sm text-slate-500">{course.description}</p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                      <Link to="/student/assessments" className="bg-slate-200 text-slate-900 hover:bg-slate-300 h-9 px-3 text-xs font-medium inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" />
                        Assessments
                      </Link>
                      <Link
                        to={`/student/courses/${course.slug}/lessons`}
                        className="bg-navy-900 text-white hover:bg-navy-800 h-9 px-3 text-xs font-medium inline-flex items-center gap-1"
                      >
                        <PlayCircle className="h-3.5 w-3.5 text-gold-500" />
                        {isComplete ? 'Review lessons' : 'Continue learning'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Track completion</span>
                      <span className="font-semibold tabular-nums text-navy-900">
                        {course.progressPct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full bg-gold-500 transition-all duration-300"
                        style={{ width: `${course.progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Module Outline */}
                  {course.modules.length > 0 && (
                    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {course.modules.map((mod) => (
                        <Link
                          key={mod.id}
                          to={`/student/courses/${course.slug}/lessons`}
                          className="group rounded-md border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-navy-900/40 hover:bg-white"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                            <span>Module {mod.position}</span>
                            {mod.lessonCount > 0 && (
                              <span className="tabular-nums text-slate-400">
                                {mod.completedLessons}/{mod.lessonCount} lessons
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1.5 text-sm font-semibold text-navy-900 group-hover:underline">
                            {mod.title}
                          </h3>
                          {mod.description && (
                            <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                              {mod.description}
                            </p>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        )}

        <MockIndicator message="Preview mode — curriculum data is mock." />
      </section>
    </PageLayout>
  )
}
