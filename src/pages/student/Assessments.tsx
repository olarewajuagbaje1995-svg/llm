import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useAuth } from '@/components/auth/AuthProvider'
import {
  getAssessments,
  isAssessmentPassed,
  startAssessmentAttempt,
} from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function StudentAssessmentsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const profileId = (user?.id ?? 'profile-1') as string
  const [assessments, setAssessments] = React.useState<{
    id: string
    title: string
    description: string | null
    pass_threshold_pct: number
    max_attempts: number
    passed: boolean
  }[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    loadAssessments()
  }, [profileId])

  async function loadAssessments() {
    setLoading(true)
    setError(null)
    try {
      const { assessments: data } = await getAssessments()
      const enriched = await Promise.all(
        data.map(async (a) => {
          const { passed } = await isAssessmentPassed(profileId, a.id)
          return {
            id: a.id,
            title: a.title,
            description: a.description,
            pass_threshold_pct: a.pass_threshold_pct,
            max_attempts: a.max_attempts,
            passed,
          }
        }),
      )
      setAssessments(enriched)
    } catch {
      setError('Failed to load assessments.')
    } finally {
      setLoading(false)
    }
  }

  async function handleStart(assessmentId: string) {
    setError(null)
    try {
      const { attempt, error } = await startAssessmentAttempt(profileId, assessmentId)
      if (error) {
        setError(error)
        return
      }
      if (attempt) {
        navigate(`/student/assessments/${assessmentId}/attempt`)
      }
    } catch {
      setError('Could not start attempt.')
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500">
        Loading assessments…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Module assessments
          </h1>
          <p className="text-sm text-slate-500">
            Your module assessments, scenario selections, and submissions.
          </p>
        </div>
      </div>

      {error && <Badge variant="error">{error}</Badge>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {assessments.length === 0 ? (
          <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
            <p className="text-slate-500 text-sm">No assessments available yet.</p>
          </div>
        ) : (
          assessments.map((a) => (
            <Card key={a.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-semibold text-slate-900">{a.title}</h3>
                  <p className="text-xs text-slate-500 truncate max-w-[240px]">
                    {a.description ?? ''}
                  </p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                    <span>Pass threshold: {a.pass_threshold_pct}%</span>
                    <span>·</span>
                    <span>Max attempts: {a.max_attempts}</span>
                  </div>
                </div>
                <Badge variant={a.passed ? 'success' : 'default'}>
                  {a.passed ? 'Passed' : 'Not attempted'}
                </Badge>
              </div>
              <Button
                onClick={() => handleStart(a.id)}
                disabled={a.passed}
                className="w-full"
              >
                {a.passed ? 'Already passed' : 'Start attempt'}
              </Button>
            </Card>
          ))
        )}
      </div>

      <MockIndicator message="Preview mode — assessment data is mock." />
    </div>
  )
}
