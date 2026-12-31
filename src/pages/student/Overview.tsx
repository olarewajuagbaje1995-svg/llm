import * as React from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FolderOpen,
  TrendingUp,
} from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { getEnrolledCourses } from '@/lib/data'
import { PageHeader, PageLayout, StatCard } from '@/components/layouts'
import { Card } from '@/components/ui/Card'
import { AnnouncementFlash } from '@/components/ui/AnnouncementFlash'

export function StudentOverviewPage() {
  const { user } = useAuth()
  const profileId = (user?.id ?? 'profile-1') as string
  const [courses, setCourses] = React.useState<{
    course: { id: string; title: string; slug: string; description: string | null }
    progress: { progress_pct: number } | null
  }[]>([])

  const loadCourses = React.useCallback(async () => {
    try {
      const { courses: data } = await getEnrolledCourses(profileId)
      setCourses(
        data.map((c) => ({
          course: {
            id: c.course.id,
            title: c.course.title,
            slug: c.course.slug,
            description: c.course.description,
          },
          progress: c.progress,
        })),
      )
    } catch {
      // Ignore — dashboard falls back to empty state.
    }
  }, [profileId])

  React.useEffect(() => {
    void loadCourses()
  }, [loadCourses])

  const completedCount = courses.filter((c) => (c.progress?.progress_pct ?? 0) >= 100).length
  const totalCount = courses.length
  const overallPct =
    totalCount === 0
      ? 0
      : Math.round(
          courses.reduce((s, c) => s + (c.progress?.progress_pct ?? 0), 0) / totalCount,
        )

  return (
    <PageLayout>
      <AnnouncementFlash />
      <PageHeader
        eyebrow="Student Portal"
        title="Dashboard"
        description="Your learning progress, next actions, and programme milestones."
        actions={
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{overallPct}%</span>
              <span className="text-slate-600">overall</span>
            </span>
            <Link to="/student/announcements" className="text-sm font-medium text-slate-600 hover:text-navy-900 flex items-center gap-1">
              <Bell className="h-4 w-4" /> Notices
            </Link>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* KPI Row */}
        <section aria-label="Progress summary" className="grid gap-4 sm:grid-cols-3 lg:grid-cols-3">
          {/* <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 sm:col-span-3 lg:col-span-1">
            <div
              className="h-full bg-gold-500 transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, overallPct))}%` }}
            />
          </div> */}
          <StatCard
            label="Enrolment"
            caption="Courses enrolled"
            value={totalCount}
            icon={<BookOpen className="h-5 w-5" />}
            variant="default"
          />
          <StatCard
            label="Milestones"
            caption="Completed courses"
            value={completedCount}
            icon={<CheckCircle2 className="h-5 w-5 text-gold-500" />}
            variant="accent"
          />
          <StatCard
            label="Trajectory"
            caption="Overall progress"
            value={`${overallPct}%`}
            icon={<TrendingUp className="h-5 w-5 text-gold-500" />}
            variant="accent"
            className="pb-4"
          />
          {/* <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-gold-500 transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, overallPct))}%` }}
            />
          </div> */}
        </section>

        {/* Quick Shortcuts */}
        <section aria-label="Portal shortcuts" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/student/learning"
            className="group flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4 text-xs font-medium text-navy-900 transition-colors hover:border-navy-900/40"
          >
            <span className="flex items-center gap-2.5">
              <BookOpen className="h-4 w-4 text-warm-600 mr-1" />
              Learning Centre
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-navy-900" />
          </Link>
          <Link
            to="/student/assessments"
            className="group flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4 text-xs font-medium text-navy-900 transition-colors hover:border-navy-900/40"
          >
            <span className="flex items-center gap-2.5">
              <ClipboardCheck className="h-4 w-4 text-warm-600 mr-1" />
              Assessments
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-navy-900" />
          </Link>
          <Link
            to="/student/assignments"
            className="group flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4 text-xs font-medium text-navy-900 transition-colors hover:border-navy-900/40"
          >
            <span className="flex items-center gap-2.5">
              <FolderOpen className="h-4 w-4 text-warm-600 mr-1" />
              Assignment Centre
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-navy-900" />
          </Link>
          <Link
            to="/student/certificates"
            className="group flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4 text-xs font-medium text-navy-900 transition-colors hover:border-navy-900/40"
          >
            <span className="flex items-center gap-2.5">
              <Award className="h-4 w-4 text-warm-600 mr-1" />
              Certificates
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-navy-900" />
          </Link>
        </section>

        {/* Courses */}
        <section aria-labelledby="overview-courses-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 id="overview-courses-heading" className="text-lg font-semibold text-navy-900">
              My courses
            </h2>
            <Link
              to="/student/courses"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 underline-offset-4 hover:underline"
            >
              View all courses
              <ArrowRight className="h-3.5 w-3.5 text-warm-600" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.length === 0 ? (
              <Card className="col-span-full p-12 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900 p-3">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-navy-900">
                  No enrolled courses yet
                </h3>
                <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                  Courses assigned to your enrolment will appear here once active.
                </p>
              </Card>
            ) : (
              courses.map((course) => {
                const pct = Math.min(100, Math.max(0, course.progress?.progress_pct ?? 0))
                const isComplete = pct >= 100

                return (
                  <article
                    key={course.course.id}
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

                      <h3 className="mt-3 text-base font-semibold text-navy-900">
                        {course.course.title}
                      </h3>
                      {course.course.description && (
                        <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">
                          {course.course.description}
                        </p>
                      )}

                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="text-slate-500">Completion</span>
                          <span className="font-semibold tabular-nums text-navy-900">
                            {pct}%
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
                        to={`/student/courses/${course.course.slug}/lessons`}
                        className={`w-full ${
                          isComplete
                            ? 'bg-slate-200 text-slate-900 hover:bg-slate-300'
                            : 'bg-navy-900 text-white hover:bg-navy-800'
                        }`}
                      >
                        {isComplete ? 'Review course' : 'Open course'}
                      </Link>
                    </div>
                  </article>
                )
              })
            )}
          </div>
        </section>
      </section>
    </PageLayout>
  )
}
