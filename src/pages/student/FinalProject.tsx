import * as React from 'react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/components/auth/AuthProvider'
import {
  getFinalProjects,
  submitFinalProject,
  getFinalProjectReviews,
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

export function StudentFinalProjectPage() {
  const { user } = useAuth()
  const profileId = (user?.id ?? 'profile-1') as string
  const [projects, setProjects] = React.useState<{
    id: string
    title: string
    description: string | null
    status: string
    submission_url: string | null
    grade: number | null
    feedback: string | null
    submitted_at: string | null
    graded_at: string | null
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
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [submissionUrl, setSubmissionUrl] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)

  React.useEffect(() => {
    loadData()
  }, [profileId])

  async function loadData() {
    setLoading(true)
    setError(null)
    try {
      const { projects: data } = await getFinalProjects(profileId)
      setProjects(
        data.map((p) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          status: p.status,
          submission_url: p.submission_url,
          grade: p.grade,
          feedback: p.feedback,
          submitted_at: p.submitted_at,
          graded_at: p.graded_at,
        })),
      )
      const latest = data[0]
      if (latest) {
        const { reviews: r } = await getFinalProjectReviews(latest.id)
        setReviews(
          r.map((x) => ({
            id: x.id,
            review_type: x.review_type,
            overall_score: x.overall_score,
            comments: x.comments,
            submitted_at: x.submitted_at,
          })),
        )
      }
    } catch {
      setError('Failed to load final project.')
    } finally {
      setLoading(false)
    }
  }

  const project = projects[0]

  async function handleSaveDraft(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
  }

  async function handleSubmit() {
    if (submitting) return
    if (!project) {
      setError('No project to submit.')
      return
    }
    setSubmitting(true)
    try {
      const { error: err } = await submitFinalProject(project.id)
      if (err) {
        setError(err)
        return
      }
      setError(null)
      await loadData()
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500">
        Loading final project…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Final project
          </h1>
          <p className="text-sm text-slate-500">
            Submit your final professional project for human assessment.
          </p>
        </div>
      </div>

      {error && <Badge variant="error">{error}</Badge>}

      <Card>
        {!project && (
          <div className="p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-2">
              Create your final project
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              Draft your project below. You can submit it for assessment when
              ready.
            </p>
            <form onSubmit={handleSaveDraft} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Title
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Project title"
                  className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your final project"
                  rows={4}
                  className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Submission link (http/https)
                </label>
                <Input
                  value={submissionUrl}
                  onChange={(e) => setSubmissionUrl(e.target.value)}
                  placeholder="https://example.com/project"
                  className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent"
                />
              </div>
              <Button type="submit" disabled={!title}>
                Save draft
              </Button>
            </form>
          </div>
        )}

        {project && (
          <>
            <div className="grid gap-4 sm:grid-cols-3 items-end">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">{project.title}</h2>
                <Badge
                  variant={
                    project.status === 'graded'
                      ? 'default'
                      : project.status === 'submitted'
                      ? 'secondary'
                      : 'outline'
                  }
                >
                  {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                </Badge>
              </div>
              {project.submission_url && isHttpUrl(project.submission_url) && (
                <a
                  href={project.submission_url}
                  className="text-sm text-warm-600 underline hover:text-warm-700"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open submission
                </a>
              )}
              {project.status === 'draft' && (
                <Button
                  onClick={handleSubmit}
                  disabled={submitting || !isHttpUrl(project.submission_url || '')}
                >
                  {submitting ? 'Submitting…' : 'Submit for assessment'}
                </Button>
              )}
            </div>

            {project.description && (
              <p className="text-sm text-slate-600">{project.description}</p>
            )}

            {project.submitted_at && (
              <p className="text-xs text-slate-500">
                Submitted {project.submitted_at.slice(0, 10)}
              </p>
            )}

            {(project.status === 'graded' || project.grade !== null) && (
              <Card className="mt-4 bg-warm-50/50 border border-warm-100">
                <div className="p-4">
                  <h3 className="text-sm font-semibold text-slate-900 mb-2">
                    Assessor feedback
                  </h3>
                  {project.grade !== null && (
                    <p className="text-sm text-slate-600">
                      Grade: <span className="font-semibold">{project.grade}/100</span>
                    </p>
                  )}
                  {project.feedback && (
                    <p className="text-sm text-slate-600">{project.feedback}</p>
                  )}
                  {project.graded_at && (
                    <p className="text-xs text-slate-500 mt-2">
                      Graded {project.graded_at.slice(0, 10)}
                    </p>
                  )}
                </div>
              </Card>
            )}

            {reviews.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-slate-900 mb-2">
                  Reviews
                </h3>
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <Card key={r.id} className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-medium text-slate-600">
                          {r.review_type.charAt(0).toUpperCase() + r.review_type.slice(1)}
                        </span>
                        {r.overall_score !== null && (
                          <span className="text-sm font-semibold text-slate-900">
                            {r.overall_score}/100
                          </span>
                        )}
                      </div>
                      {r.comments && <p className="text-sm text-slate-600">{r.comments}</p>}
                      <p className="text-xs text-slate-500">
                        {r.submitted_at.slice(0, 10)}
                      </p>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {!project && (
        <p className="text-xs text-slate-400">
          Projects are assessed by a human assessor. In preview mode all data
          is mock and submissions are not persisted.
        </p>
      )}

      <MockIndicator message="Preview mode — final project data is mock." />
    </div>
  )
}
