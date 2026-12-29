import * as React from 'react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useAuth } from '@/components/auth/AuthProvider'
import { getEnrolledCourses } from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function StudentCoursesPage() {
  const { user } = useAuth()
  const profileId = (user?.id ?? 'profile-1') as string
  const [courses, setCourses] = React.useState<{
    course: { id: string; title: string; slug: string; description: string | null; status: string }
    modules: { id: string; title: string }[]
    progress: { progress_pct: number } | null
  }[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    loadCourses()
  }, [profileId])

  async function loadCourses() {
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
      setError('Failed to load your courses.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500">
        Loading your courses…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">My courses</h1>
          <p className="text-sm text-slate-500">
            Your enrolled courses and completion progress.
          </p>
        </div>
      </div>

      {error && <Badge variant="error">{error}</Badge>}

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
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500">Modules</span>
                    <span className="text-slate-900">{course.modules.length}</span>
                  </div>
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
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition-colors w-full"
                >
                  Open course
                </a>
              </Card>
            )
          })
        )}
      </div>

      <MockIndicator message="Preview mode — course data is mock." />
    </div>
  )
}
