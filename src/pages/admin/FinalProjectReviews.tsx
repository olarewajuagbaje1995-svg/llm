import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/components/auth/AuthProvider'
import {
  getFinalProjects,
  getFinalProjectReviews,
  recordProjectReview,
  assignReviewer,
} from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'

function isHttpUrl(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export function AdminFinalProjectReviewsPage() {
  const { user } = useAuth()
  const staffId = (user?.id ?? 'staff-1') as string
  const [projects, setProjects] = React.useState<{
    id: string
    profile_id: string
    title: string
    description: string | null
    status: string
    submission_url: string | null
    grade: number | null
    assessor_id: string | null
    created_at: string
  }[]>([])
  const [reviews, setReviews] = React.useState<{
    id: string
    review_type: string
    overall_score: number | null
    comments: string | null
    submitted_at: string
  }[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [selectedProject, setSelectedProject] = React.useState<string | null>(null)
  const [criteriaScores, setCriteriaScores] = React.useState<{
    depth: number
    accuracy: number
    clarity: number
    recommendations: number
  }>({ depth: 0, accuracy: 0, clarity: 0, recommendations: 0 })
  const [overallScore, setOverallScore] = React.useState('')
  const [comments, setComments] = React.useState('')
  const [assigning, setAssigning] = React.useState<Set<string>>(new Set())
  const [recording, setRecording] = React.useState<Set<string>>(new Set())

  React.useEffect(() => {
    loadProjects()
  }, [staffId])

  async function loadProjects() {
    setLoading(true)
    setError(null)
    try {
      // Staff see all projects; load a broad list then filter to submitted/graded.
      const { projects: data } = await getFinalProjects()
      setProjects(
        data
          .filter((p) => p.status === 'submitted' || p.status === 'graded')
          .map((p) => ({
            id: p.id,
            profile_id: p.profile_id,
            title: p.title,
            description: p.description,
            status: p.status,
            submission_url: p.submission_url,
            grade: p.grade,
            assessor_id: p.assessor_id,
            created_at: p.created_at,
          })),
      )
    } catch {
      setError('Failed to load final project reviews queue.')
    } finally {
      setLoading(false)
    }
  }

  async function loadReviews(projectId: string) {
    try {
      const { reviews: r } = await getFinalProjectReviews(projectId)
      setReviews(
        r.map((x) => ({
          id: x.id,
          review_type: x.review_type,
          overall_score: x.overall_score,
          comments: x.comments,
          submitted_at: x.submitted_at,
        })),
      )
    } catch {
      // reviews optional
    }
  }

  function overallFromCriteria() {
    const vals = Object.values(criteriaScores)
    const sum = vals.reduce((a, b) => a + b, 0)
    return Math.round((sum / (vals.length * 20)) * 100)
  }

  async function handleAssign(projectId: string) {
    if (assigning.has(projectId)) return
    setAssigning((prev) => new Set([...prev, projectId]))
    try {
      const { error: err } = await assignReviewer(projectId, staffId)
      if (err) {
        setError(err)
        return
      }
      setError(null)
      await loadProjects()
    } finally {
      setAssigning((prev) => {
        const next = new Set(prev)
        next.delete(projectId)
        return next
      })
    }
  }

  async function handleRecordReview(projectId: string) {
    if (recording.has(projectId)) return
    const overall = Number(overallScore) || overallFromCriteria()
    if (!Number.isFinite(overall) || overall < 0 || overall > 100) {
      setError('Enter a valid overall score between 0 and 100.')
      return
    }
    setRecording((prev) => new Set([...prev, projectId]))
    try {
      const { error: err } = await recordProjectReview(
        projectId,
        criteriaScores,
        overall,
        comments || '',
      )
      if (err) {
        setError(err)
        return
      }
      setError(null)
      setOverallScore('')
      setComments('')
      setCriteriaScores({ depth: 0, accuracy: 0, clarity: 0, recommendations: 0 })
      await loadProjects()
      if (selectedProject === projectId) {
        loadReviews(projectId)
      }
    } finally {
      setRecording((prev) => {
        const next = new Set(prev)
        next.delete(projectId)
        return next
      })
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Final project reviews" title="Loading reviews queue…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading reviews queue…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Final project reviews"
        title="Final project reviews"
        description="Review queue for submitted and graded final projects."
      />

      {error && <Badge variant="error">{error}</Badge>}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="pb-2 text-sm font-semibold text-slate-500">Project</th>
              <th className="pb-2 text-sm font-semibold text-slate-500">Learner</th>
              <th className="pb-2 text-sm font-semibold text-slate-500">Status</th>
              <th className="pb-2 text-sm font-semibold text-slate-500">Submission</th>
              <th className="pb-2 text-sm font-semibold text-slate-500 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {projects.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500 text-sm">
                  No projects in the review queue.
                </td>
              </tr>
            ) : (
              projects.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-4 text-sm text-navy-900">{p.title}</td>
                  <td className="py-4 text-sm text-slate-600">
                    Learner {p.profile_id.slice(-6)}
                  </td>
                  <td className="py-4 text-sm">
                    <Badge
                      variant={p.status === 'graded' ? 'default' : 'secondary'}
                    >
                      {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                    </Badge>
                  </td>
                  <td className="py-4 text-sm">
                    {p.submission_url && isHttpUrl(p.submission_url) ? (
                      <a
                        href={p.submission_url}
                        className="text-warm-600 underline hover:text-warm-700"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open link
                      </a>
                    ) : (
                      <span className="text-slate-400 text-sm">—</span>
                    )}
                  </td>
                  <td className="py-4 text-right">
                    <Button
                      size="sm"
                      disabled={assigning.has(p.id) || p.assessor_id === staffId}
                      onClick={() => handleAssign(p.id)}
                    >
                      {assigning.has(p.id) ? 'Assigning…' : 'Assign to me'}
                    </Button>
                    {p.assessor_id === staffId && (
                      <Button
                        size="sm"
                        disabled={recording.has(p.id)}
                        onClick={() => {
                          setSelectedProject(p.id)
                          loadReviews(p.id)
                        }}
                      >
                        {recording.has(p.id) ? 'Recording…' : 'Record review'}
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedProject && (
        <Card>
          <form onSubmit={(e) => { e.preventDefault(); handleRecordReview(selectedProject as string) }} className="p-6 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-navy-900">Record review</h2>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setSelectedProject(null)}
              >
                Close
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="col-span-full sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Depth
                </label>
                <Input
                  type="number"
                  min={0}
                  max={20}
                  value={criteriaScores.depth}
                  onChange={(e) =>
                    setCriteriaScores({ ...criteriaScores, depth: Number(e.target.value) || 0 })
                  }
                  className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent"
                />
              </div>
              <div className="col-span-full sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Accuracy
                </label>
                <Input
                  type="number"
                  min={0}
                  max={20}
                  value={criteriaScores.accuracy}
                  onChange={(e) =>
                    setCriteriaScores({ ...criteriaScores, accuracy: Number(e.target.value) || 0 })
                  }
                  className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent"
                />
              </div>
              <div className="col-span-full sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Clarity
                </label>
                <Input
                  type="number"
                  min={0}
                  max={20}
                  value={criteriaScores.clarity}
                  onChange={(e) =>
                    setCriteriaScores({ ...criteriaScores, clarity: Number(e.target.value) || 0 })
                  }
                  className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent"
                />
              </div>
              <div className="col-span-full sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Recommendations
                </label>
                <Input
                  type="number"
                  min={0}
                  max={20}
                  value={criteriaScores.recommendations}
                  onChange={(e) =>
                    setCriteriaScores({
                      ...criteriaScores,
                      recommendations: Number(e.target.value) || 0,
                    })
                  }
                  className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent"
                />
              </div>
              <div className="col-span-full">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Overall score (0–100)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={overallScore}
                  onChange={(e) => setOverallScore(e.target.value)}
                  className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Suggested from criteria: {overallFromCriteria()}/100
                </p>
              </div>
              <div className="col-span-full">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Comments
                </label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  rows={3}
                  className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={recording.has(selectedProject as string)}
              >
                {recording.has(selectedProject as string) ? 'Recording…' : 'Record review'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="pb-2 text-sm font-semibold text-slate-500">Review</th>
              <th className="pb-2 text-sm font-semibold text-slate-500 text-right">Score</th>
              <th className="pb-2 text-sm font-semibold text-slate-500">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reviews.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-8 text-center text-slate-500 text-sm">
                  No reviews recorded yet.
                </td>
              </tr>
            ) : (
              reviews.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="py-4 text-sm text-navy-900">
                    {r.comments || 'Review submitted'}
                  </td>
                  <td className="py-4 text-sm text-right text-navy-900">
                    {r.overall_score !== null ? `${r.overall_score}/100` : '—'}
                  </td>
                  <td className="py-4 text-sm text-slate-500">
                    {r.submitted_at.slice(0, 10)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-400">
        Reviews are recorded by staff ({staffId}). Submission links open in a
        new tab only when they use http/https. In preview mode all data is mock.
      </p>

      <MockIndicator message="Preview mode — review data is mock." />
    </PageLayout>
  )
}
