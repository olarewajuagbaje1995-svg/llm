import * as React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/components/auth/AuthProvider'
import { PageHeader, PageLayout } from '@/components/layouts'
import {
  getAssessments,
  getAssessmentScenarios,
  getAssessmentAttempt,
  startAssessmentAttempt,
  recordAssessmentAnswer,
  submitAssessment,
} from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'

type ScenarioLike = {
  id: string
  title: string
  prompt: string
  scenario_type: string
  points: number
  position: number
}

export function StudentAssessmentAttemptPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { assessmentId } = useParams<{ assessmentId?: string }>()
  const profileId = (user?.id ?? 'profile-1') as string
  const [assessment, setAssessment] = React.useState<{
    id: string
    title: string
    pass_threshold_pct: number
  } | null>(null)
  const [scenarios, setScenarios] = React.useState<ScenarioLike[]>([])
  const [attempt, setAttempt] = React.useState<{
    id: string
    attempt_number: number
    completed_at: string | null
    score_pct: number | null
    passed: boolean | null
  } | null>(null)
  const [answers, setAnswers] = React.useState<Record<string, string>>({})
  const [loading, setLoading] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [result, setResult] = React.useState<{ passed: boolean; scorePct: number } | null>(null)

  React.useEffect(() => {
    initAttempt()
  }, [profileId, assessmentId])

  async function initAttempt() {
    setLoading(true)
    setError(null)
    try {
      const { assessments: data } = await getAssessments()
      const a = data.find((x) => x.id === assessmentId)
      if (!a) {
        setError('Assessment not found.')
        setLoading(false)
        return
      }
      setAssessment({
        id: a.id,
        title: a.title,
        pass_threshold_pct: a.pass_threshold_pct,
      })

      const { scenarios: scenData } = await getAssessmentScenarios(assessmentId ?? '')
      setScenarios(
        scenData.map((s) => ({
          id: s.id,
          title: s.title,
          prompt: s.prompt,
          scenario_type: s.scenario_type,
          points: s.points,
          position: s.position,
        })),
      )

      const { attempt: existing } = await getAssessmentAttempt(
        profileId,
        assessmentId ?? '',
      )
      if (existing) {
        setAttempt({
          id: existing.id,
          attempt_number: existing.attempt_number,
          completed_at: existing.completed_at,
          score_pct: existing.score_pct,
          passed: existing.passed,
        })
      } else {
        const { attempt: created, error: err } = await startAssessmentAttempt(
          profileId,
          assessmentId ?? '',
        )
        if (err) {
          setError(err)
          setLoading(false)
          return
        }
        if (created) {
          setAttempt({
            id: created.id,
            attempt_number: created.attempt_number,
            completed_at: created.completed_at,
            score_pct: created.score_pct,
            passed: created.passed,
          })
        }
      }
    } catch {
      setError('Failed to load assessment attempt.')
    } finally {
      setLoading(false)
    }
  }

  async function handleAnswerChange(scenarioId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [scenarioId]: value }))
    if (!attempt?.id) return
    await recordAssessmentAnswer(attempt.id, scenarioId, value)
  }

  async function handleSubmit() {
    if (!attempt?.id || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const { passed, scorePct, error: err } = await submitAssessment(attempt.id)
      if (err) {
        setError(err)
        setSubmitting(false)
        return
      }
      setResult({ passed: passed ?? false, scorePct: scorePct ?? 0 })
      setAttempt((prev) =>
        prev ? { ...prev, passed: passed ?? false, score_pct: scorePct ?? 0 } : prev,
      )
    } catch {
      setError('Failed to submit assessment.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500">
        Loading assessment…
      </div>
    )
  }

  if (!assessment || !attempt) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500">
        Assessment not available.
      </div>
    )
  }

  const threshold = assessment.pass_threshold_pct
  const alreadyCompleted = attempt.completed_at != null || result != null

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Assessment"
        title={assessment.title}
        description={`Attempt ${attempt.attempt_number} · Pass threshold: ${threshold}%`}
        actions={
          <Button
            onClick={() => navigate(`/student/assessments`)}
            size="sm"
            variant="outline"
          >
            Back to assessments
          </Button>
        }
      />

      <section className="animate-slide-up space-y-8">
        {error && <Badge variant="error" className="shrink-0">{error}</Badge>}

        {alreadyCompleted && result && (
          <Card className="border-slate-200">
            <div className="p-4">
              <div className="flex items-center gap-3 mb-2">
                <Badge variant={result.passed ? 'success' : 'error'}>
                  {result.passed ? 'Passed' : 'Not passed'}
                </Badge>
                <span className="text-sm font-semibold text-navy-900">
                  Score: {result.scorePct}%
                </span>
              </div>
              <p className="text-sm text-slate-500">
                {result.passed
                  ? 'You passed this assessment.'
                  : `You scored below the ${threshold}% threshold. You may retry.`}
              </p>
            </div>
          </Card>
        )}

        {!alreadyCompleted && (
          <form
            onSubmit={(e) => { e.preventDefault(); handleSubmit() }}
            className="space-y-6"
          >
            {scenarios.map((s) => (
              <Card key={s.id} className="p-4 border-slate-100">
                <div className="flex items-start gap-2 mb-2">
                  <span className="shrink-0 text-sm font-semibold text-navy-900">
                    {s.position}
                  </span>
                  <div>
                    <h4 className="font-semibold text-navy-900">{s.title}</h4>
                    <p className="text-sm text-slate-500">{s.prompt}</p>
                  </div>
                </div>
                <Input
                  type="text"
                  defaultValue={answers[s.id] ?? ''}
                  onChange={(e) => handleAnswerChange(s.id, e.target.value)}
                  label={`Answer for ${s.title}`}
                  placeholder="Type your answer…"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-warm-500 focus:border-transparent"
                />
              </Card>
            ))}
            <div className="flex items-center justify-between">
              <Badge variant="secondary">
                {scenarios.length} scenario{scenarios.length !== 1 ? 's' : ''}
              </Badge>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit assessment'}
              </Button>
            </div>
          </form>
        )}

        <MockIndicator message="Preview mode — assessment data is mock." />
      </section>
    </PageLayout>
  )
}
