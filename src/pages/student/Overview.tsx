import * as React from 'react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { useAuth } from '@/components/auth/AuthProvider'
import { getEnrolledCourses } from '@/lib/data'

export function StudentOverviewPage() {
  const { user } = useAuth()
  const profileId = (user?.id ?? 'profile-1') as string
  const [courses, setCourses] = React.useState<{
    course: { id: string; title: string; slug: string; description: string | null }
    progress: { progress_pct: number } | null
  }[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    loadCourses()
  }, [profileId])

  async function loadCourses() {
    setLoading(true)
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
    } finally {
      setLoading(false)
    }
  }

  const completedCount = courses.filter((c) => (c.progress?.progress_pct ?? 0) >= 100).length
  const totalCount = courses.length
  const overallPct =
    totalCount === 0 ? 0 : Math.round((courses.reduce((s, c) => s + (c.progress?.progress_pct ?? 0), 0) / totalCount) / 1)

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">Your IDPPAG LEARN dashboard — progress, next actions, and upcoming deadlines.</p>
        </div>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center text-slate-500">Loading your progress…</div>
      ) : (
        <div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">Courses enrolled</p>
                  <h3 className="text-2xl font-bold text-slate-900">{totalCount}</h3>
                </div>
                <Badge variant="default">{totalCount}</Badge>
              </div>
            </Card>
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">Completed</p>
                  <h3 className="text-2xl font-bold text-slate-900">{completedCount}</h3>
                </div>
                <Badge variant={completedCount === totalCount && totalCount > 0 ? 'success' : 'default'}>
                  {completedCount}
                </Badge>
              </div>
            </Card>
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">Overall progress</p>
                  <h3 className="text-2xl font-bold text-slate-900">{overallPct}%</h3>
                </div>
                <Badge variant="default">{overallPct}%</Badge>
              </div>
            </Card>
          </div>

          <h2 className="text-lg font-semibold text-slate-900">My courses</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.length === 0 ? (
              <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
                <p className="text-slate-500 text-sm">You are not enrolled in any courses yet.</p>
              </div>
            ) : (
              courses.map((course) => {
                const pct = course.progress?.progress_pct ?? 0
                return (
                  <Card key={course.course.id} className="hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <h3 className="font-semibold text-slate-900">{course.course.title}</h3>
                        <p className="text-xs text-slate-500 truncate max-w-[220px]">
                          {course.course.description ?? ''}
                        </p>
                      </div>
                      <Badge variant={pct === 100 ? 'success' : 'default'}>
                        {pct === 100 ? 'Complete' : 'In progress'}
                      </Badge>
                    </div>
                    <div className="mb-3">
                      <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600"
                          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                        />
                      </div>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-sm font-semibold text-slate-900">{pct}%</span>
                        <span className="text-xs text-slate-500">complete</span>
                      </div>
                    </div>
                    <a
                      href={`/student/courses/${course.course.slug}/lessons`}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors"
                    >
                      Open course
                    </a>
                  </Card>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
