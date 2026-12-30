import * as React from 'react'
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  RotateCcw,
  Send,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Input'
import { useAuth } from '@/components/auth/AuthProvider'
import {
  getFinalProjects,
  submitFinalProject,
  getFinalProjectReviews,
} from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { PageHeader, PageLayout } from '@/components/layouts'

interface FinalProjectItem {
  id: string
  title: string
  description: string | null
  status: string
  submission_url: string | null
  grade: number | null
  feedback: string | null
  submitted_at: string | null
  graded_at: string | null
}

interface ReviewItem {
  id: string
  review_type: string
  overall_score: number | null
  comments: string | null
  submitted_at: string
}

function isHttpUrl(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

function formatDate(value: string | null): string {
  if (!value) return '—'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value.slice(0, 10)
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

function formatLabel(value: string): string {
  if (!value) return 'Draft'
  return value.charAt(0).toUpperCase() + value.slice(1).replace(/_/g, ' ')
}

export function StudentFinalProjectPage() {
  const { user } = useAuth()
  const profileId = (user?.id ?? 'profile-1') as string

  const [projects, setProjects] = React.useState<FinalProjectItem[]>([])
  const [reviews, setReviews] = React.useState<ReviewItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)

  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [submissionUrl, setSubmissionUrl] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)

  const loadData = React.useCallback(async () => {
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
      } else {
        setReviews([])
      }
    } catch {
      setError('Unable to load your final project right now.')
    } finally {
      setLoading(false)
    }
  }, [profileId])

  React.useEffect(() => {
    void loadData()
  }, [loadData])

  const project = projects[0]

  async function handleSaveDraft(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)

    if (!title.trim()) {
      setError('Please enter a project title.')
      return
    }
    if (submissionUrl.trim() && !isHttpUrl(submissionUrl.trim())) {
      setError('Submission link must be a valid http:// or https:// URL.')
      return
    }

    setNotice('Draft validated locally. Connect your live persistence handler to save changes.')
  }

  async function handleSubmit() {
    if (submitting) return
    setNotice(null)
    if (!project) {
      setError('No project available to submit.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const { error: err } = await submitFinalProject(project.id)
      if (err) {
        setError(err)
        return
      }
      setNotice('Final project submitted for human assessment.')
      await loadData()
    } catch {
      setError('Unable to submit final project. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const statusLabel = project ? formatLabel(project.status) : 'Not started'
  const isGraded = project?.status === 'graded' || (project?.grade !== null && project?.grade !== undefined)

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Capstone & Assessment"
        title="Final Project"
        description="Draft, submit, and review assessor feedback on your final professional project."
        actions={
          <div className="flex shrink-0 flex-wrap items-center gap-2.5 self-start">
            <div className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden="true" />
              <span className="font-semibold">{statusLabel}</span>
            </div>
            {project && project.grade !== null && (
              <div className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 whitespace-nowrap">
                <CheckCircle2 className="h-3.5 w-3.5 text-navy-900" aria-hidden="true" />
                <span className="font-semibold tabular-nums">{project.grade}/100</span>
                <span className="text-slate-500">grade</span>
              </div>
            )}
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Notice */}
        {notice && (
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 border-l-4 border-l-navy-900 bg-white px-6 py-4 text-sm text-navy-900">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-warm-600" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs font-medium text-slate-500 hover:text-navy-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white px-6 py-5 sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">Action required</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button type="button" onClick={() => void loadData()} variant="outline">
                <RotateCcw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="h-64 animate-pulse rounded-lg border border-slate-200 bg-white p-6 sm:p-8" />
        )}

        {/* Draft Creation Form */}
        {!loading && !project && (
          <section className="rounded-xl border border-slate-200 bg-white px-6 py-6 sm:px-8">
            <div className="mb-5 border-b border-slate-100 pb-4">
              <h2 className="text-base font-semibold text-navy-900">
                Create your final project
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Draft your project details below. Once ready, submit the completed link for human
                assessment.
              </p>
            </div>

            <form onSubmit={handleSaveDraft} className="space-y-4">
              <div>
                <label
                  htmlFor="final-project-title"
                  className="mb-1.5 block text-xs font-medium text-navy-900"
                >
                  Project title
                </label>
                <Input
                  id="final-project-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter your project title"
                  className="h-11 w-full rounded-lg bg-white text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-gold-500/25"
                />
              </div>

              <div>
                <label
                  htmlFor="final-project-description"
                  className="mb-1.5 block text-xs font-medium text-navy-900"
                >
                  Description
                </label>
                <Textarea
                  id="final-project-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summarize your project objectives, scope, and deliverables"
                  rows={4}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-gold-500/25"
                />
              </div>

              <div>
                <label
                  htmlFor="final-project-url"
                  className="mb-1.5 block text-xs font-medium text-navy-900"
                >
                  Submission link (http / https)
                </label>
                <Input
                  id="final-project-url"
                  value={submissionUrl}
                  onChange={(e) => setSubmissionUrl(e.target.value)}
                  placeholder="https://example.com/project"
                  className="h-11 w-full bg-white text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-gold-500/25"
                />
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Projects are reviewed by a human assessor. In preview mode, data is mock and not
                  persisted.
                </p>
                <Button type="submit" disabled={!title.trim()} className="bg-navy-900 text-white hover:bg-navy-800">
                  <FileText className="h-3.5 w-3.5 text-gold-500 mr-1" />
                  Save draft
                </Button>
              </div>
            </form>
          </section>
        )}

        {/* Active Project View */}
        {!loading && project && (
          <div className="space-y-5">
            <section
              className={`rounded-xl border bg-white px-6 py-6 sm:px-8 ${
                isGraded
                  ? 'border-slate-200 border-l-4 border-l-gold-500'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`rounded-sm px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                        isGraded ? 'bg-navy-900 text-white' : 'border border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      {statusLabel}
                    </span>
                    {project.submitted_at && (
                      <span className="inline-flex items-center gap-1.5 text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-warm-600" />
                        Submitted {formatDate(project.submitted_at)}
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl font-semibold text-navy-900">{project.title}</h2>
                  {project.description && (
                    <p className="text-sm leading-relaxed text-slate-500">
                      {project.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  {project.submission_url && isHttpUrl(project.submission_url) && (
                    <a
                      href={project.submission_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-navy-900 hover:bg-slate-50 hover:border-navy-900/40"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open submission
                    </a>
                  )}
                  {project.status === 'draft' && (
                    <Button
                      type="button"
                      onClick={() => void handleSubmit()}
                      disabled={submitting || !isHttpUrl(project.submission_url ?? '')}
                      className="bg-navy-900 text-white hover:bg-navy-800"
                    >
                      <Send className="h-3.5 w-3.5 text-gold-500" />
                      {submitting ? 'Submitting…' : 'Submit for assessment'}
                    </Button>
                  )}
                </div>
              </div>

              {isGraded && (
                <div className="mt-5 rounded-md border border-slate-200 bg-slate-50 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-navy-900">Assessor feedback</h3>
                    {project.grade !== null && (
                      <span className="rounded-sm bg-navy-900 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-white">
                        Grade: {project.grade}/100
                      </span>
                    )}
                  </div>
                  {project.feedback && (
                    <p className="mt-2.5 text-sm leading-relaxed text-navy-900">
                      {project.feedback}
                    </p>
                  )}
                  {project.graded_at && (
                    <p className="mt-3 text-xs text-slate-500">
                      Graded on {formatDate(project.graded_at)}
                    </p>
                  )}
                </div>
              )}
            </section>

            {/* Reviews */}
            {reviews.length > 0 && (
              <section className="rounded-xl border border-slate-200 bg-white px-6 py-6 sm:px-8">
                <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3.5">
                  <ClipboardList className="h-4 w-4 text-warm-600" />
                  <h3 className="text-base font-semibold text-navy-900">Reviews</h3>
                </div>

                <div className="space-y-3">
                  {reviews.map((r) => (
                    <article
                      key={r.id}
                      className="rounded-md border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-warm-600">
                          {formatLabel(r.review_type)}
                        </span>
                        {r.overall_score !== null && (
                          <span className="text-sm font-semibold tabular-nums text-navy-900">
                            {r.overall_score}/100
                          </span>
                        )}
                      </div>
                      {r.comments && (
                        <p className="mt-2 text-sm leading-relaxed text-navy-900">
                          {r.comments}
                        </p>
                      )}
                      <p className="mt-2.5 text-xs text-slate-500">
                        Submitted {formatDate(r.submitted_at)}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        <MockIndicator message="Preview mode — final project data is mock." />
      </section>
    </PageLayout>
  )
}
