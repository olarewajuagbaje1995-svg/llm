import * as React from 'react'
import { CheckCircle2, Play } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import {
  getChallenges,
  getChallengeTasks,
  getLearnerChallengeProgress,
  checkInChallengeTask,
} from '@/lib/data'
import type { Database } from '@/lib/database'
import { MockIndicator } from '@/components/ui/MockIndicator'

type Challenge = Database['public']['Tables']['challenges']['Row']
type ChallengeTask = Database['public']['Tables']['challenge_tasks']['Row']
type LearnerChallengeProgress = Database['public']['Tables']['learner_challenge_progress']['Row']

// Preview-mode enrolment for the signed-in learner. In production this comes
// from the authenticated user's enrolment record.
const MOCK_ENROLMENT_ID = 'enr-1'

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

  React.useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    setError(null)
    try {
      const { challenges: allChallenges } = await getChallenges()
      const active = allChallenges.filter((c) => c.status === 'active')

      if (active.length > 0) {
        setActiveChallenge(active[0])
        await loadTasksAndProgress(active[0].id)
      }
    } catch {
      setError('Failed to load your challenge.')
    } finally {
      setLoading(false)
    }
  }

  async function loadTasksAndProgress(challengeId: string) {
    try {
      const { tasks: t } = await getChallengeTasks(challengeId)
      setTasks(t)
    } catch {
      setError('Failed to load tasks.')
    }
    try {
      const { progress: p } = await getLearnerChallengeProgress(MOCK_ENROLMENT_ID)
      setProgress(p)
    } catch {
      setError('Failed to load your progress.')
    }
  }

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
    setCheckingIn((prev) => new Set([...prev, task.id]))
    try {
      const { error } = await checkInChallengeTask(MOCK_ENROLMENT_ID, task.id)
      if (error) throw new Error(error)
      const { progress: updated } = await getLearnerChallengeProgress(MOCK_ENROLMENT_ID)
      setProgress(updated)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Check-in failed.')
    } finally {
      setCheckingIn((prev) => {
        const next = new Set(prev)
        next.delete(task.id)
        return next
      })
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500">
        Loading your challenge…
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">30-Day Challenge</h1>
            <p className="text-sm text-slate-500">
              Your daily challenge activities, deadlines, and completion status.
            </p>
          </div>
        </div>
        <Badge variant="error">{error}</Badge>
        <MockIndicator message="Preview mode — challenge data is mock." />
      </div>
    )
  }

  if (!activeChallenge) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">30-Day Challenge</h1>
            <p className="text-sm text-slate-500">
              Your daily challenge activities, deadlines, and completion status.
            </p>
          </div>
        </div>
        <Card className="border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
          <p className="text-slate-500 text-sm">No active challenge is available for your enrolment yet.</p>
        </Card>
        <MockIndicator message="Preview mode — challenge data is mock." />
      </div>
    )
  }

  const completedCount = Object.values(progressByTask).filter(
    (p) => p.status === 'completed',
  ).length
  const total = tasks.length

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-100 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
            <Play className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {activeChallenge.title}
            </h1>
            <p className="text-sm text-slate-500">{activeChallenge.description ?? 'Your 30-day challenge.'}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="success">{completedCount} / {total} complete</Badge>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tasks.length === 0 ? (
          <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
            <p className="text-slate-500 text-sm">No tasks have been published for this challenge yet.</p>
          </div>
        ) : (
          tasks.map((task) => {
            const p = progressByTask[task.id]
            const done = p?.status === 'completed'
            return (
              <Card key={task.id} className={`hover:shadow-md transition-shadow ${done ? 'ring-1 ring-blue-500/50' : ''}`}>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">{task.title}</h3>
                    <p className="text-xs text-slate-500">Day {task.day_number} · {TASK_TYPE_LABELS[task.task_type]}</p>
                  </div>
                  <Badge variant={done ? 'success' : 'default'}>
                    {done ? 'Complete' : STATUS_LABELS[p?.status ?? 'not_started']}
                  </Badge>
                </div>
                <p className="text-sm text-slate-600 line-clamp-2 mb-4">{task.prompt}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    Due {task.due_offset_hours}h after day starts
                  </span>
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => handleCheckIn(task)}
                      disabled={checkingIn.has(task.id)}
                      isLoading={checkingIn.has(task.id)}
                    >
                      {checkingIn.has(task.id) ? 'Checking in…' : 'Check in'}
                    </Button>
                  )}
                </div>
              </Card>
            )
          })
        )}
      </div>

      <MockIndicator message="Preview mode — challenge data is mock." />
    </div>
  )
}
