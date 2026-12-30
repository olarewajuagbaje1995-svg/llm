import * as React from 'react'
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  FileCheck2,
  FolderOpen,
  RotateCcw,
  Search,
  Upload,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/components/auth/AuthProvider'
import { PageHeader, PageLayout } from '@/components/layouts'
import { supabase } from '@/lib/supabase'

type AssignmentStatus = 'pending' | 'submitted' | 'graded' | 'overdue'
type AssignmentFilter = 'all' | AssignmentStatus

interface AssignmentItem {
  id: string
  title: string
  description: string
  moduleTitle?: string
  dueAt: string | null
  maxPoints: number
  status: AssignmentStatus
  scorePct: number | null
  feedback: string | null
  submissionUrl: string | null
  submittedAt: string | null
}

const FILTER_LABELS: Record<AssignmentFilter, string> = {
  all: 'All assignments',
  pending: 'Pending',
  submitted: 'Submitted',
  graded: 'Graded',
  overdue: 'Overdue',
}

function formatDate(value: string | null): string {
  if (!value) return 'No due date'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

function normalizeStatus(row: Record<string, unknown>): AssignmentStatus {
  const raw = String(row.status ?? '').toLowerCase()
  if (raw === 'graded') return 'graded'
  if (raw === 'submitted') return 'submitted'
  const dueAt = row.due_at ? new Date(String(row.due_at)) : null
  if (dueAt && !Number.isNaN(dueAt.getTime()) && dueAt.getTime() < Date.now()) {
    return 'overdue'
  }
  return 'pending'
}

export function StudentAssignmentsPage() {
  const { user } = useAuth()
  const profileId = user?.id ?? null

  const [assignments, setAssignments] = React.useState<AssignmentItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<AssignmentFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')

  const [activeAssignmentId, setActiveAssignmentId] = React.useState<string | null>(null)
  const [submissionUrl, setSubmissionUrl] = React.useState('')
  const [submissionNotes, setSubmissionNotes] = React.useState('')
  const [submittingId, setSubmittingId] = React.useState<string | null>(null)
  const [feedbackNotice, setFeedbackNotice] = React.useState<string | null>(null)

  const loadAssignments = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    if (!supabase) {
      setAssignments([])
      setError('Supabase client is not configured in this environment.')
      setLoading(false)
      return
    }

    const { data, error: queryError } = await supabase
      .from('assignments')
      .select(
        'id, title, description, due_at, max_points, status, score_pct, feedback, submission_url, submitted_at',
      )
      .order('due_at', { ascending: true, nullsFirst: false })

    if (queryError) {
      setAssignments([])
      setError(
        queryError.code === 'PGRST205'
          ? 'Assignment records are not available in this environment yet.'
          : queryError.message || 'Unable to load assignments right now.',
      )
      setLoading(false)
      return
    }

    const normalized: AssignmentItem[] = (data ?? []).map((row: Record<string, unknown>) => ({
      id: String(row.id ?? crypto.randomUUID()),
      title: String(row.title ?? 'Untitled assignment'),
      description: String(row.description ?? ''),
      moduleTitle: row.module_title ? String(row.module_title) : undefined,
      dueAt: row.due_at ? String(row.due_at) : null,
      maxPoints: typeof row.max_points === 'number' ? row.max_points : 100,
      status: normalizeStatus(row),
      scorePct: typeof row.score_pct === 'number' ? row.score_pct : null,
      feedback: row.feedback ? String(row.feedback) : null,
      submissionUrl: row.submission_url ? String(row.submission_url) : null,
      submittedAt: row.submitted_at ? String(row.submitted_at) : null,
    }))

    setAssignments(normalized)
    setLoading(false)
  }, [])

  React.useEffect(() => {
    void loadAssignments()
  }, [loadAssignments])

  function openSubmissionDrawer(item: AssignmentItem) {
    setFeedbackNotice(null)
    setActiveAssignmentId((prev) => (prev === item.id ? null : item.id))
    setSubmissionUrl(item.submissionUrl ?? '')
    setSubmissionNotes('')
  }

  async function handleSubmitAssignment(e: React.FormEvent, item: AssignmentItem) {
    e.preventDefault()
    setFeedbackNotice(null)

    const trimmedUrl = submissionUrl.trim()
    if (!trimmedUrl) {
      setFeedbackNotice('Provide a submission link or document URL before submitting.')
      return
    }

    if (!supabase || !profileId) {
      setFeedbackNotice('Sign in with a verified student account to submit coursework.')
      return
    }

    const sb = supabase
    setSubmittingId(item.id)
    const submittedAt = new Date().toISOString()

    const { error: updateError } = await sb
      .from('assignments')
      .update({
        submission_url: trimmedUrl,
        submission_notes: submissionNotes.trim() || null,
        status: 'submitted',
        submitted_at: submittedAt,
        student_id: profileId,
      } as never)
      .eq('id', item.id)

    setSubmittingId(null)

    if (updateError) {
      setFeedbackNotice(updateError.message || 'Unable to record submission.')
      return
    }

    setAssignments((prev) =>
      prev.map((row) =>
        row.id === item.id
          ? {
              ...row,
              submissionUrl: trimmedUrl,
              status: 'submitted',
              submittedAt,
            }
          : row,
      ),
    )
    setActiveAssignmentId(null)
    setSubmissionNotes('')
    setFeedbackNotice(`Submission recorded for "${item.title}".`)
  }

  const counts = React.useMemo(() => {
    let pending = 0
    let submitted = 0
    let graded = 0
    let overdue = 0
    for (const item of assignments) {
      if (item.status === 'pending') pending += 1
      else if (item.status === 'submitted') submitted += 1
      else if (item.status === 'graded') graded += 1
      else if (item.status === 'overdue') overdue += 1
    }
    return { pending, submitted, graded, overdue }
  }, [assignments])

  const filteredAssignments = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return assignments.filter((item) => {
      if (filter !== 'all' && item.status !== filter) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.moduleTitle ?? '').toLowerCase().includes(q)
      )
    })
  }, [assignments, filter, searchQuery])

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Coursework & Grading"
        title="Assignment Centre"
        description="Submit assignments, monitor due dates, and review faculty feedback and grades."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 whitespace-nowrap p-2">
              <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden="true" />
              <span className="font-semibold tabular-nums">
                {counts.pending + counts.overdue}
              </span>
              <span className="text-slate-500">due</span>
            </div>
            <div className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 whitespace-nowrap p-2">
              <FileCheck2 className="h-4 w-4 text-navy-900" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{counts.graded}</span>
              <span className="text-slate-500">graded</span>
            </div>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Toolbar */}
        <section
          aria-label="Filter assignments"
          className="rounded-xl border border-slate-200 bg-white px-6 py-4 sm:px-8"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2 lg:border-b-0 lg:pb-0"
              role="tablist"
              aria-label="Assignment statuses"
            >
              {(Object.keys(FILTER_LABELS) as AssignmentFilter[]).map((key) => {
                const activeTab = filter === key
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab}
                    onClick={() => setFilter(key)}
                    className={`inline-flex h-9 rounded-none border-b-2 px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 my-2 ${
                      activeTab
                        ? 'border-gold-500 font-semibold text-navy-900'
                        : 'border-transparent text-slate-500 hover:text-navy-900'
                    }`}
                  >
                    {FILTER_LABELS[key]}
                  </button>
                )
              })}
            </div>

            <label className="relative block w-full min-w-0 sm:w-64 flex items-center justify-end">
              {/* <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /> */}
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search assignments..."
                aria-label="Search assignments"
                className="h-11 w-2/3 rounded-lg border border-slate-200 bg-white p-4 text-sm text-navy-900 outline-none transition-colors placeholder:text-slate-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/25"
              />
            </label>
          </div>
        </section>

        {/* Feedback Notice */}
        {feedbackNotice && (
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 border-l-4 border-l-navy-900 bg-white px-6 py-4 text-sm text-navy-900">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-warm-600" />
              <span>{feedbackNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackNotice(null)}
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
                  <h2 className="text-sm font-semibold text-navy-900">Assignments unavailable</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button
                type="button"
                onClick={() => void loadAssignments()}
                variant="outline"
              >
                <RotateCcw className="h-4 w-4 mr-1" />
                Retry
              </Button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-36 animate-pulse rounded-lg border border-slate-200 bg-white px-8 py-6"
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredAssignments.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center sm:px-8">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900">
              <FolderOpen className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              {assignments.length === 0 ? 'No assignments published yet' : 'No matching assignments'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {assignments.length === 0
                ? 'Coursework briefs, submission deadlines, and graded feedback will appear here once assigned.'
                : 'Clear your search query or switch back to All assignments.'}
            </p>
            {assignments.length > 0 && (
              <div className="mt-5">
                <Button
                  type="button"
                  onClick={() => {
                    setFilter('all')
                    setSearchQuery('')
                  }}
                  variant="outline"
                >
                  Reset filters
                </Button>
              </div>
            )}
          </div>
        )}

        {/* List */}
        {!loading && !error && filteredAssignments.length > 0 && (
          <div className="space-y-4">
            {filteredAssignments.map((item) => {
              const isDrawerOpen = activeAssignmentId === item.id
              const isSubmitting = submittingId === item.id

              return (
                <article
                  key={item.id}
                  className={`rounded-xl border bg-white px-6 py-6 sm:px-8 ${
                    item.status === 'overdue'
                      ? 'border-slate-200 border-l-4 border-l-gold-500'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-sm px-2 py-0.5 font-semibold uppercase tracking-wide ${
                            item.status === 'graded'
                              ? 'bg-navy-900 text-white'
                              : item.status === 'submitted'
                                ? 'border border-navy-900/20 bg-slate-50 text-navy-900'
                                : item.status === 'overdue'
                                  ? 'bg-gold-50/20 text-navy-900'
                                  : 'border border-slate-200 bg-slate-50 text-slate-600'
                          }`}
                        >
                          {item.status}
                        </span>
                        {item.moduleTitle && (
                          <span className="text-slate-500">{item.moduleTitle}</span>
                        )}
                      </div>

                      <h2 className="text-lg font-semibold text-navy-900">{item.title}</h2>
                      {item.description && (
                        <p className="text-sm text-slate-500">{item.description}</p>
                      )}

                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-warm-600" />
                          Due: {formatDate(item.dueAt)}
                        </span>
                        <span>Max points: {item.maxPoints}</span>
                        {item.scorePct !== null && (
                          <span className="font-semibold text-navy-900">
                            Grade: {item.scorePct}%
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                      {item.submissionUrl && (
                        <a
                          href={item.submissionUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-navy-900 hover:bg-slate-50 hover:border-navy-900/40"
                        >
                          View submission
                        </a>
                      )}
                      <Button
                        type="button"
                        onClick={() => openSubmissionDrawer(item)}
                        className={
                          item.status === 'graded'
                            ? 'bg-slate-200 text-slate-900 hover:bg-slate-300'
                            : 'bg-navy-900 text-white hover:bg-navy-800'
                        }
                      >
                        <Upload className="h-3.5 w-3.5 text-gold-500" />
                        {item.submissionUrl ? 'Resubmit' : 'Submit work'}
                      </Button>
                    </div>
                  </div>

                  {item.feedback && (
                    <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-navy-900">
                      <span className="font-semibold text-navy-900">Faculty feedback: </span>
                      {item.feedback}
                    </div>
                  )}

                  {isDrawerOpen && (
                    <form
                      onSubmit={(e) => void handleSubmitAssignment(e, item)}
                      className="mt-5 space-y-4 border-t border-slate-200 pt-5"
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block text-xs font-medium text-navy-900">
                          Submission URL (Drive, GitHub, or document link)
                          <Input
                            type="url"
                            required
                            value={submissionUrl}
                            onChange={(e) => setSubmissionUrl(e.target.value)}
                            placeholder="https://..."
                            className="mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-navy-900 outline-none transition-colors focus:border-gold-500 focus:ring-2 focus:ring-gold-500/25"
                          />
                        </label>
                        <label className="block text-xs font-medium text-navy-900">
                          Notes for assessor (optional)
                          <Input
                            type="text"
                            value={submissionNotes}
                            onChange={(e) => setSubmissionNotes(e.target.value)}
                            placeholder="Summary of deliverables..."
                            className="mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-navy-900 outline-none transition-colors focus:border-gold-500 focus:ring-2 focus:ring-gold-500/25"
                          />
                        </label>
                      </div>

                      <div className="flex items-center justify-end gap-2.5">
                        <Button
                          type="button"
                          onClick={() => setActiveAssignmentId(null)}
                          className="bg-slate-200 text-slate-900 hover:bg-slate-300"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={isSubmitting}
                          className="bg-navy-900 text-white hover:bg-navy-800"
                        >
                          {isSubmitting ? 'Submitting…' : 'Confirm submission'}
                        </Button>
                      </div>
                    </form>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>
    </PageLayout>
  )
}
