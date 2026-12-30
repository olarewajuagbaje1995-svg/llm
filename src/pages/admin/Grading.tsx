import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/components/auth/AuthProvider'
import { getGrades, getRubrics, getRubricCriteria, publishGrade } from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function AdminGradingPage() {
  const { user } = useAuth()
  const staffId = (user?.id ?? 'staff-1') as string
  const [grades, setGrades] = React.useState<{
    id: string
    attempt_id: string
    score: number | null
    status: string
    created_at: string
  }[]>([])
  const [rubrics, setRubrics] = React.useState<{ id: string; title: string }[]>([])
  const [criteria, setCriteria] = React.useState<{ id: string; title: string; max_points: number }[]>([])
  const [selectedRubric, setSelectedRubric] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [publishing, setPublishing] = React.useState<Set<string>>(new Set())
  const [score, setScore] = React.useState('')
  const [feedback, setFeedback] = React.useState('')

  React.useEffect(() => {
    loadData()
  }, [staffId])

  async function loadData() {
    setLoading(true)
    setError(null)
    try {
      const { grades: g } = await getGrades()
      const { rubrics: r } = await getRubrics()
      setGrades(
        g.map((x) => ({
          id: x.id,
          attempt_id: x.attempt_id,
          score: x.score ?? null,
          status: x.status ?? 'graded',
          created_at: x.created_at,
        })),
      )
      setRubrics(
        r.map((x) => ({ id: x.id, title: x.title })),
      )
      if (r.length > 0) {
        setSelectedRubric(r[0].id)
        loadCriteria(r[0].id)
      }
    } catch {
      setError('Failed to load grading data.')
    } finally {
      setLoading(false)
    }
  }

  async function loadCriteria(rubricId: string) {
    try {
      const { criteria: c } = await getRubricCriteria(rubricId)
      setCriteria(c.map((x) => ({ id: x.id, title: x.title, max_points: x.max_points })))
    } catch {
      // criteria optional for publishing
    }
  }

  async function handlePublish(attemptId: string) {
    if (publishing.has(attemptId)) return
    if (!selectedRubric) {
      setError('Select a rubric first.')
      return
    }
    const s = Number(score)
    if (!Number.isFinite(s) || s < 0 || s > 100) {
      setError('Enter a valid score between 0 and 100.')
      return
    }
    setPublishing((prev) => new Set([...prev, attemptId]))
    try {
      const { error: err } = await publishGrade(attemptId, selectedRubric, s, feedback || '')
      if (err) {
        setError(err)
        return
      }
      setError(null)
      setScore('')
      setFeedback('')
      await loadData()
    } finally {
      setPublishing((prev) => {
        const next = new Set(prev)
        next.delete(attemptId)
        return next
      })
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Grading queue" title="Loading grading queue…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading grading queue…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Grading queue"
        title="Grading queue"
        description="Review assessment attempts and publish grades with rubric criteria."
      />

      {error && <Badge variant="error">{error}</Badge>}

      <Card className="grid gap-4 sm:grid-cols-12 items-start">
        <div className="sm:col-span-4 space-y-3">
          <h3 className="text-sm font-semibold text-navy-900">Rubric</h3>
          <select
            value={selectedRubric ?? ''}
            onChange={(e) => {
              setSelectedRubric(e.target.value || null)
              if (e.target.value) loadCriteria(e.target.value)
            }}
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent"
          >
            {rubrics.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-4 space-y-3">
          <h3 className="text-sm font-semibold text-navy-900">Score</h3>
          <input
            value={score}
            onChange={(e) => setScore(e.target.value)}
            placeholder="0–100"
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent"
          />
        </div>

        <div className="sm:col-span-4 space-y-3">
          <h3 className="text-sm font-semibold text-navy-900">Feedback</h3>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={2}
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent"
          />
        </div>
      </Card>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="pb-2 text-sm font-semibold text-slate-500">Attempt</th>
              <th className="pb-2 text-sm font-semibold text-slate-500">Criteria</th>
              <th className="pb-2 text-sm font-semibold text-slate-500 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {grades.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-8 text-center text-slate-500 text-sm">
                  No attempts awaiting grading.
                </td>
              </tr>
            ) : (
              grades.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50">
                  <td className="py-4 text-sm text-slate-900">Attempt {g.attempt_id.slice(-6)}</td>
                  <td className="py-4 text-sm text-slate-500">
                    {criteria.length > 0
                      ? criteria.map((c) => `${c.title} (${c.max_points})`).join(', ')
                      : '—'}
                  </td>
                  <td className="py-4 text-right">
                    <Button
                      size="sm"
                      disabled={publishing.has(g.id) || !selectedRubric}
                      onClick={() => handlePublish(g.id)}
                    >
                      {publishing.has(g.id) ? 'Publishing…' : 'Publish grade'}
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-400">
        Grading is performed by staff ({staffId}). In preview mode all data is
        mock and no grades are persisted.
      </p>

      <MockIndicator message="Preview mode — grading data is mock." />
    </PageLayout>
  )
}
