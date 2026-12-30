import * as React from 'react'
import {
  AlertCircle,
  Award,
  CheckCircle2,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Input'
import { useAuth } from '@/components/auth/AuthProvider'
import { getGrades, requestReassessment, isReassessmentAllowed } from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { PageHeader, PageLayout } from '@/components/layouts'

type GradeFilter = 'all' | 'published' | 'pending'

interface GradeRow {
  id: string
  attempt_id: string
  score: number | null
  status: string
  created_at: string
}

const FILTER_LABELS: Record<GradeFilter, string> = {
  all: 'All grades',
  published: 'Published',
  pending: 'Other',
}

function formatDate(value: string): string {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value.slice(0, 10)
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

function formatStatus(value: string): string {
  if (!value) return 'Graded'
  return value.charAt(0).toUpperCase() + value.slice(1).replace(/_/g, ' ')
}

export function StudentGradesPage() {
  const { user } = useAuth()
  const profileId = (user?.id ?? 'profile-1') as string

  const [grades, setGrades] = React.useState<GradeRow[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<GradeFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')

  const [requesting, setRequesting] = React.useState<Set<string>>(new Set())
  const [modalAttemptId, setModalAttemptId] = React.useState<string | null>(null)
  const [reason, setReason] = React.useState('')

  const loadGrades = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { grades: data } = await getGrades()
      setGrades(
        data.map((g) => ({
          id: g.id,
          attempt_id: g.attempt_id,
          score: g.score ?? null,
          status: g.status ?? 'graded',
          created_at: g.created_at,
        })),
      )
    } catch {
      setError('Unable to load your grades right now.')
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadGrades()
  }, [profileId, loadGrades])

  async function openReassessmentModal(attemptId: string) {
    if (requesting.has(attemptId)) return
    setError(null)
    setNotice(null)
    const { allowed } = await isReassessmentAllowed(profileId, attemptId)
    if (!allowed) {
      setError('Reassessment is not allowed for this attempt.')
      return
    }
    setReason('')
    setModalAttemptId(attemptId)
  }

  async function handleConfirmReassessment(e: React.FormEvent) {
    e.preventDefault()
    if (!modalAttemptId || requesting.has(modalAttemptId)) return
    const trimmed = reason.trim()
    if (!trimmed) {
      setError('Please provide a brief reason for your reassessment request.')
      return
    }

    const attemptId = modalAttemptId
    setRequesting((prev) => new Set([...prev, attemptId]))
    setError(null)
    try {
      const { error: reqError } = await requestReassessment(attemptId, trimmed)
      if (reqError) {
        setError(reqError)
        return
      }
      setModalAttemptId(null)
      setReason('')
      setNotice(`Reassessment request submitted for Attempt ${attemptId.slice(-6)}.`)
      await loadGrades()
    } finally {
      setRequesting((prev) => {
        const next = new Set(prev)
        next.delete(attemptId)
        return next
      })
    }
  }

  const publishedCount = grades.filter((g) => g.status === 'published').length
  const scoredGrades = grades
    .map((g) => g.score)
    .filter((s): s is number => typeof s === 'number')
  const averageScore =
    scoredGrades.length > 0
      ? Math.round(scoredGrades.reduce((sum, s) => sum + s, 0) / scoredGrades.length)
      : null

  const filteredGrades = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return grades.filter((g) => {
      if (filter === 'published' && g.status !== 'published') return false
      if (filter === 'pending' && g.status === 'published') return false
      if (!q) return true
      return (
        g.attempt_id.toLowerCase().includes(q) ||
        g.status.toLowerCase().includes(q) ||
        (g.score !== null && `${g.score}%`.includes(q))
      )
    })
  }, [grades, filter, searchQuery])

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Academic Transcript"
        title="My Grades"
        description="Review published assessment grades and submit reassessment requests when eligible."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 whitespace-nowrap p-2">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{publishedCount}</span>
              <span className="text-slate-500">published</span>
            </div>
            <div className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 whitespace-nowrap p-2">
              <Award className="h-4 w-4 text-navy-900" aria-hidden="true" color='gold' />
              <span className="font-semibold tabular-nums">
                {averageScore === null ? '—' : `${averageScore}%`}
              </span>
              <span className="text-slate-500">avg</span>
            </div>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Toolbar */}
        <section
          aria-label="Filter grades"
          className="rounded-xl border border-slate-200 bg-white px-6 py-4 sm:px-8"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex items-center gap-1.5 border-b border-slate-200 pb-2 lg:border-b-0 lg:pb-0 w-full"
              role="tablist"
              aria-label="Grade status"
            >
              {(Object.keys(FILTER_LABELS) as GradeFilter[]).map((key) => {
                const activeTab = filter === key
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab}
                    onClick={() => setFilter(key)}
                    className={`inline-flex h-9 rounded-none border-b-2 px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 mr-2 ${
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

            <label className="relative block w-full min-w-0 sm:w-64">
              {/* <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /> */}
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search attempt or score..."
                aria-label="Search grades"
                className="h-11 w-full rounded-lg border border-slate-200 bg-white p-4 text-sm text-navy-900 placeholder:text-slate-400 outline-none transition-colors focus:border-gold-500 focus:ring-2 focus:ring-gold-500/25"
              />
            </label>
          </div>
        </section>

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
              <Button type="button" onClick={() => void loadGrades()} variant="outline">
                <RotateCcw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="h-56 animate-pulse rounded-lg border border-slate-200 bg-white p-6 sm:p-8" />
        )}

        {/* Table */}
        {!loading && (
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    <th className="px-6 py-4">Assessment attempt</th>
                    <th className="px-6 py-4">Score</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Published</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredGrades.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-500">
                        {grades.length === 0 ? 'No published grades yet.' : 'No grade records match your active filter.'}
                      </td>
                    </tr>
                  ) : (
                    filteredGrades.map((g) => {
                      const isBusy = requesting.has(g.attempt_id)
                      const isPublished = g.status === 'published'
                      return (
                        <tr key={g.id} className="transition-colors hover:bg-slate-50">
                          <td className="px-6 py-4 text-sm font-medium text-navy-900 whitespace-nowrap">
                            Attempt {g.attempt_id.slice(-6)}
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold tabular-nums text-navy-900 whitespace-nowrap">
                            {g.score === null ? '—' : `${g.score}%`}
                          </td>
                          <td className="px-6 py-4 text-xs whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-0.5 font-semibold uppercase tracking-wide ${
                                isPublished ? 'bg-navy-900 text-white' : 'border border-slate-200 bg-slate-50 text-slate-600'
                              }`}
                            >
                              {isPublished && (
                                <span
                                  className="h-1.5 w-1.5 rounded-full bg-gold-500"
                                  aria-hidden="true"
                                />
                              )}
                              {formatStatus(g.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">
                            {formatDate(g.created_at)}
                          </td>
                          <td className="px-6 py-4 text-right whitespace-nowrap">
                            <Button
                              type="button"
                              onClick={() => void openReassessmentModal(g.attempt_id)}
                              disabled={isBusy}
                              className="bg-navy-900 text-white hover:bg-navy-800"
                            >
                              {isBusy ? 'Requesting…' : 'Request reassessment'}
                            </Button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <p className="text-xs text-slate-500">
          Reassessment requests are reviewed by an assessor and are only permitted for attempts
          that did not meet the pass threshold.
        </p>

        <MockIndicator message="Preview mode — grades data is mock." />
      </section>

      {/* Reassessment Modal */}
      {modalAttemptId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reassessment-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-warm-600">
                  Academic Review
                </p>
                <h2
                  id="reassessment-modal-title"
                  className="mt-1 text-lg font-semibold text-navy-900"
                >
                  Request Reassessment
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalAttemptId(null)}
                aria-label="Close reassessment modal"
                className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-navy-900 hover:text-navy-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleConfirmReassessment(e)} className="mt-4 space-y-4">
              <p className="text-xs text-slate-500">
                Attempt <span className="font-mono font-semibold text-navy-900">{modalAttemptId.slice(-6)}</span>
              </p>

              <label className="block text-xs font-medium text-navy-900">
                Reason for reassessment
                <Textarea
                  required
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why you are requesting a reassessment..."
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-gold-500/25"
                />
              </label>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <Button
                  type="button"
                  onClick={() => setModalAttemptId(null)}
                  className="bg-slate-200 text-slate-900 hover:bg-slate-300"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={requesting.has(modalAttemptId) || !reason.trim()}
                  className="bg-navy-900 text-white hover:bg-navy-800"
                >
                  {requesting.has(modalAttemptId) ? 'Submitting…' : 'Submit request'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageLayout>
  )
}
