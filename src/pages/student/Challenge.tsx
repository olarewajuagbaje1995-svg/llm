import * as React from 'react'
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  getChallenges,
  getChallengeTasks,
  getLearnerChallengeProgress,
  checkInChallengeTask,
} from '@/lib/data'
import type { Database } from '@/lib/database'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { PageHeader, PageLayout } from '@/components/layouts'
import { Card } from '@/components/ui/Card'

type Challenge = Database['public']['Tables']['challenges']['Row']
type ChallengeTask = Database['public']['Tables']['challenge_tasks']['Row']
type LearnerChallengeProgress = Database['public']['Tables']['learner_challenge_progress']['Row']

type ChallengeFilter = 'all' | 'pending' | 'completed'

// Preview-mode enrolment for the signed-in learner. In production this comes
// from the authenticated user's enrolment record.
const MOCK_ENROLMENT_ID = 'enr-1'

const FILTER_LABELS: Record<ChallengeFilter, string> = {
  all: 'All days',
  pending: 'Pending',
  completed: 'Completed',
}

const STATUS_LABELS: Record<string, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed',
  skipped: 'Skipped',
}

const TASK_TYPE_LABELS: Record<string, string> = {
  read: 'Read',
  watch: 'Watch',
  reflect: 'Reflect',
  submit: 'Submit',
  quiz: 'Quiz',
}

export function StudentChallengePage() {
  const [tasks, setTasks] = React.useState<ChallengeTask[]>([])
  const [progress, setProgress] = React.useState<LearnerChallengeProgress[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [checkingIn, setCheckingIn] = React.useState<Set<string>>(new Set())
  const [activeChallenge, setActiveChallenge] = React.useState<Challenge | null>(null)
  const [filter, setFilter] = React.useState<ChallengeFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')

  const loadTasksAndProgress = React.useCallback(async (challengeId: string) => {
    try {
      const { tasks: t } = await getChallengeTasks(challengeId)
      setTasks(t)
    } catch {
      setError('Unable to load challenge tasks right now.')
    }
    try {
      const { progress: p } = await getLearnerChallengeProgress(MOCK_ENROLMENT_ID)
      setProgress(p)
    } catch {
      setError('Unable to load your challenge progress right now.')
    }
  }, [])

  const loadData = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { challenges: allChallenges } = await getChallenges()
      const active = allChallenges.filter((c) => c.status === 'active')

      if (active.length > 0) {
        setActiveChallenge(active[0])
        await loadTasksAndProgress(active[0].id)
      } else {
        setActiveChallenge(null)
        setTasks([])
      }
    } catch {
      setError('Unable to load your challenge right now.')
    } finally {
      setLoading(false)
    }
  }, [loadTasksAndProgress])

  React.useEffect(() => {
    void loadData()
  }, [loadData])

  const progressByTask = React.useMemo(
    () =>
      progress.reduce<Record<string, LearnerChallengeProgress>>((acc, p) => {
        if (p.task_id) acc[p.task_id] = p
        return acc
      }, {}),
    [progress],
  )

  async function handleCheckIn(task: ChallengeTask) {
    if (checkingIn.has(task.id)) return
    setError(null)
    setCheckingIn((prev) => new Set([...prev, task.id]))
    try {
      const { error: checkInError } = await checkInChallengeTask(MOCK_ENROLMENT_ID, task.id)
      if (checkInError) throw new Error(checkInError)
      const { progress: updated } = await getLearnerChallengeProgress(MOCK_ENROLMENT_ID)
      setProgress(updated)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Check-in failed. Please try again.')
    } finally {
      setCheckingIn((prev) => {
        const next = new Set(prev)
        next.delete(task.id)
        return next
      })
    }
  }

  const completedCount = tasks.filter(
    (task) => progressByTask[task.id]?.status === 'completed',
  ).length
  const totalCount = tasks.length
  const pendingCount = Math.max(0, totalCount - completedCount)
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const filteredTasks = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return tasks.filter((task) => {
      const done = progressByTask[task.id]?.status === 'completed'
      if (filter === 'completed' && !done) return false
      if (filter === 'pending' && done) return false
      if (!q) return true
      return (
        task.title.toLowerCase().includes(q) ||
        (task.prompt ?? '').toLowerCase().includes(q) ||
        String(task.day_number).includes(q) ||
        (TASK_TYPE_LABELS[task.task_type] ?? task.task_type).toLowerCase().includes(q)
      )
    })
  }, [tasks, progressByTask, filter, searchQuery])

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Structured Cohort Track"
        title={activeChallenge ? activeChallenge.title : '30-Day Challenge'}
        description={
          activeChallenge?.description ??
            'Your daily challenge activities, deadlines, and completion status.'
        }
        actions={
          activeChallenge && (
            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
                <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden="true" />
                <span className="font-semibold tabular-nums">{pendingCount}</span>
                <span className="text-slate-600">pending</span>
              </span>
              <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
                <CheckCircle2 className="h-3.5 w-3.5 text-navy-900" aria-hidden="true" />
                <span className="font-semibold tabular-nums">
                  {completedCount} / {totalCount}
                </span>
                <span className="text-slate-600">complete</span>
              </span>
            </div>
          )
        }
      />

      <section className="animate-slide-up space-y-8">
        {activeChallenge && totalCount > 0 && (
          <div className="border-t border-slate-100 pt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">Challenge progress</span>
              <span className="font-semibold tabular-nums text-navy-900">{completionPct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-gold-500 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <section className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white p-5 sm:p-6 mt-6">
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
          </section>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-6">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div key={idx} className="h-48 animate-pulse rounded-lg border border-slate-200 bg-white p-6" />
            ))}
          </div>
        )}

        {/* No active challenge */}
        {!loading && !error && !activeChallenge && (
          <Card className="p-12 text-center mt-6">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900">
              <Play className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              No active challenge assigned
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              No active 30-day challenge is available for your enrolment yet. Check back once your
              cohort track opens.
            </p>
          </Card>
        )}

        {/* Toolbar + Task Grid */}
        {!loading && activeChallenge && (
          <>
            <section
              aria-label="Filter challenge tasks"
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 mt-6"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div
                  className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2 lg:border-b-0 lg:pb-0"
                  role="tablist"
                  aria-label="Task status"
                >
                  {(Object.keys(FILTER_LABELS) as ChallengeFilter[]).map((key) => {
                    const activeTab = filter === key
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={activeTab}
                        onClick={() => setFilter(key)}
                        className={`
                          inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2
                          ${activeTab
                            ? 'border-navy-900 bg-navy-900 text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900'
                          }
                        `}
                      >
                        {FILTER_LABELS[key]}
                      </button>
                    )
                  })}
                </div>

                <label className="relative block w-full min-w-0 sm:w-64">
                  <span className="sr-only">Search</span>
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search day or activity..."
                    aria-label="Search challenge tasks"
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-warm-500 focus:bg-white focus:ring-2 focus:ring-warm-500/15"
                  />
                </label>
              </div>
            </section>

            {filteredTasks.length === 0 ? (
              <Card className="p-12 text-center mt-6">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900">
                  <Calendar className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-semibold text-navy-900">
                  {tasks.length === 0 ? 'No tasks published yet' : 'No matching challenge tasks'}
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
                  {tasks.length === 0
                    ? 'Daily activities for this challenge will appear here once published.'
                    : 'Clear your search query or switch back to All days.'}
                </p>
                {tasks.length > 0 && (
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
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-6">
                {filteredTasks.map((task) => {
                  const p = progressByTask[task.id]
                  const done = p?.status === 'completed'
                  const isBusy = checkingIn.has(task.id)
                  const typeLabel = TASK_TYPE_LABELS[task.task_type] ?? task.task_type

                  return (
                    <article
                      key={task.id}
                      className={`flex h-full flex-col justify-between rounded-xl border bg-white p-6 transition-colors ${
                        done
                          ? 'border-slate-200 border-t-2 border-t-gold-500'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                            Day {task.day_number} · {typeLabel}
                          </span>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-sm px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                              done
                                ? 'bg-navy-900 text-white'
                                : 'border border-slate-200 bg-slate-50 text-slate-600'
                            }`}
                          >
                            {done ? (
                              <>
                                <CheckCircle2 className="h-3 w-3 text-gold-500" />
                                Complete
                              </>
                            ) : (
                              <>
                                <Clock className="h-3 w-3 text-warm-600" />
                                {STATUS_LABELS[p?.status ?? 'not_started']}
                              </>
                            )}
                          </span>
                        </div>

                        <h2 className="mt-3 text-base font-semibold text-navy-900">
                          {task.title}
                        </h2>
                        <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">
                          {task.prompt}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <span className="text-xs text-slate-500">
                          Due {task.due_offset_hours}h after start
                        </span>
                        {done ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900">
                            <CheckCircle2 className="h-4 w-4 text-gold-500" />
                            Checked in
                          </span>
                        ) : (
                          <Button
                            type="button"
                            onClick={() => void handleCheckIn(task)}
                            disabled={isBusy}
                            className="bg-navy-900 text-white hover:bg-navy-800 h-9 px-4 text-xs font-medium"
                          >
                            {isBusy ? 'Checking in…' : 'Check in'}
                          </Button>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </>
        )}

        <MockIndicator message="Preview mode — challenge data is mock." />
      </section>
    </PageLayout>
  )
}
