import * as React from 'react'
import {
  LayoutDashboard,
  FileText,
  Award,
  Users,
  ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageLayout, PageHeader, StatCard } from '@/components/layouts'
import { Button } from '@/components/ui/Button'
import {
  getAdminProgrammes,
  getAdminCourses,
  getAdminAssessments,
  getAdminEnrolments,
} from '@/lib/data'

export function AdminDashboardPage() {
  const [stats, setStats] = React.useState<{
    programmes: number
    courses: number
    assessments: number
    enrolments: number
  }>({
    programmes: 0,
    courses: 0,
    assessments: 0,
    enrolments: 0,
  })
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    setError(null)
    try {
      const [
        programmesResult,
        coursesResult,
        assessmentsResult,
        enrolmentsResult,
      ] = await Promise.all([
        getAdminProgrammes(),
        getAdminCourses(),
        getAdminAssessments(),
        getAdminEnrolments(),
      ])
      if (programmesResult.error) throw new Error(programmesResult.error)
      if (coursesResult.error) throw new Error(coursesResult.error)
      if (assessmentsResult.error) throw new Error(assessmentsResult.error)
      if (enrolmentsResult.error) throw new Error(enrolmentsResult.error)
      setStats({
        programmes: programmesResult.programmes.length,
        courses: coursesResult.courses.length,
        assessments: assessmentsResult.assessments.length,
        enrolments: enrolmentsResult.enrolments.length,
      })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Dashboard" title="Loading dashboard…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading dashboard…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Dashboard"
        title="Dashboard"
        description="Academy overview — enrolments, completions, and key metrics."
      />

      {error && (
        <div
          className="rounded-lg border border-error/20 bg-errorLight p-4 text-error-dark text-sm"
        >
          {error}
        </div>
      )}

      {/* KPI Row */}
      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Programmes"
          value={stats.programmes}
          icon={<LayoutDashboard className="h-5 w-5" />}
        />
        <StatCard
          label="Courses"
          value={stats.courses}
          icon={<FileText className="h-5 w-5" />}
        />
        <StatCard
          label="Assessments"
          value={stats.assessments}
          icon={<Award className="h-5 w-5" />}
        />
        <StatCard
          label="Active enrolments"
          value={stats.enrolments}
          icon={<Users className="h-5 w-5" />}
          caption={stats.enrolments === 0 ? 'No enrolments yet' : undefined}
        />
      </section>

      {/* Quick actions */}
      <section
        aria-label="Quick actions"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Link to="/admin/programmes">
          <Button className="flex w-full items-center justify-between gap-2 text-left px-4 py-3">
            Manage programmes
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Button>
        </Link>
        <Link to="/admin/courses">
          <Button className="flex w-full items-center justify-between gap-2 text-left px-4 py-3">
            Manage courses
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Button>
        </Link>
        <Link to="/admin/assessments">
          <Button className="flex w-full items-center justify-between gap-2 text-left px-4 py-3">
            Manage assessments
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Button>
        </Link>
        <Link to="/admin/cohorts">
          <Button className="flex w-full items-center justify-between gap-2 text-left px-4 py-3">
            Manage cohorts
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Button>
        </Link>
      </section>
    </PageLayout>
  )
}
