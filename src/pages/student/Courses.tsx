import * as React from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  RotateCcw,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/components/auth/AuthProvider'
import { getEnrolledCourses } from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { PageHeader, PageLayout } from '@/components/layouts'
import { Card } from '@/components/ui/Card'

type CourseFilter = 'all' | 'in_progress' | 'completed'

interface EnrolledCourseItem {
  course: {
    id: string
    title: string
    slug: string
    description: string | null
    status: string
  }
  modules: { id: string; title: string }[]
  progress: { progress_pct: number } | null
}

const FILTER_LABELS: Record<CourseFilter, string> = {
  all: 'All courses',
  in_progress: 'In progress',
  completed: 'Completed',
}

export function StudentCoursesPage() {
  const { user } = useAuth()
  const profileId = (user?.id ?? 'profile-1') as string

  const [courses, setCourses] = React.useState<EnrolledCourseItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<CourseFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')

  const loadCourses = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { courses: data } = await getEnrolledCourses(profileId)
      setCourses(
        data.map((c) => ({
          course: {
            id: c.course.id,
            title: c.course.title,
            slug: c.course.slug,
            description: c.course.description,
            status: c.course.status,
          },
          modules: c.modules,
          progress: c.progress,
        })),
      )
    } catch {
      setError('Unable to load your enrolled courses right now.')
    } finally {
      setLoading(false)
    }
  }, [profileId])

  React.useEffect(() => {
    void loadCourses()
  }, [loadCourses])

  const completedCount = courses.filter(
    (item) => (item.progress?.progress_pct ?? 0) >= 100,
  ).length
  const inProgressCount = courses.length - completedCount

  const filteredCourses = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return courses.filter((item) => {
      const pct = item.progress?.progress_pct ?? 0
      const isComplete = pct >= 100
      if (filter === 'completed' && !isComplete) return false
      if (filter === 'in_progress' && isComplete) return false
      if (!q) return true
      return (
        item.course.title.toLowerCase().includes(q) ||
        (item.course.description ?? '').toLowerCase().includes(q)
      )
    })
  }, [courses, filter, searchQuery])

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Enrolled Curriculum"
        title="My Courses"
        description="Access your enrolled courses, review module structure, and track completion progress."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm p-2">
              <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{inProgressCount}</span>
              <span className="text-slate-600">in progress</span>
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm p-2">
              <CheckCircle2 className="h-4 w-4 text-navy-900" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{completedCount}</span>
              <span className="text-slate-600">completed</span>
            </span>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Toolbar */}
        <section
          aria-label="Filter courses"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex items-center gap-1.5 border-b border-slate-200 pb-2 lg:border-b-0 lg:pb-0 w-full"
              role="tablist"
              aria-label="Course completion status"
            >
              {(Object.keys(FILTER_LABELS) as CourseFilter[]).map((key) => {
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
                placeholder="Search courses..."
                aria-label="Search courses"
                className="h-11 w-full rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-warm-500 focus:bg-white focus:ring-2 focus:ring-warm-500/15"
              />
            </label>
          </div>
        </section>

        {/* Error */}
        {error && (
          <section className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">Courses unavailable</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button type="button" onClick={() => void loadCourses()} variant="outline">
                <RotateCcw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          </section>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="h-60 animate-pulse rounded-lg border border-slate-200 bg-white p-6" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredCourses.length === 0 && (
          <Card className="p-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900 w-fit p-3">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              {courses.length === 0 ? 'No enrolled courses yet' : 'No matching courses'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {courses.length === 0
                ? 'Courses assigned to your programme enrolment will appear here once active.'
                : 'Clear your search query or switch back to All courses.'}
            </p>
            {courses.length > 0 && (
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

        {/* Grid */}
        {!loading && !error && filteredCourses.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((item) => {
              const pct = Math.min(100, Math.max(0, item.progress?.progress_pct ?? 0))
              const isComplete = pct >= 100

              return (
                <article
                  key={item.course.id}
                  className={`flex h-full flex-col justify-between rounded-lg border bg-white p-6 transition-colors ${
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
                    </div>

                    <h2 className="mt-3 text-base font-semibold text-navy-900">
                      {item.course.title}
                    </h2>
                    {item.course.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">
                        {item.course.description}
                      </p>
                    )}

                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <div className="mb-2 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 text-slate-500">
                          <Layers className="h-3.5 w-3.5 text-warm-600" />
                          {item.modules.length} module{item.modules.length !== 1 ? 's' : ''}
                        </span>
                        <span className="font-semibold tabular-nums text-navy-900">
                          {pct}% complete
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full bg-gold-500 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Link
                      to={`/student/courses/${item.course.slug}/lessons`}
                      className={`w-full ${
                        isComplete
                          ? 'bg-slate-200 text-slate-900 hover:bg-slate-300'
                          : 'bg-navy-900 text-white hover:bg-navy-800'
                      } inline-flex items-center justify-center rounded-md h-10 px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2`}
                    >
                      {isComplete ? 'Review course' : 'Open course'}
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <MockIndicator message="Preview mode — course data is mock." />
      </section>
    </PageLayout>
  )
}
