import * as React from 'react'
import { Plus, Trash2, Edit2 } from 'lucide-react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge, Alert } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'
import { Card } from '@/components/ui/Card'
import { Select, Textarea } from '@/components/ui/Input'
import {
  getChallenges,
  createChallenge,
  updateChallenge,
  deleteChallenge,
  getChallengeTasks,
  createChallengeTask,
  updateChallengeTask,
  deleteChallengeTask,
} from '@/lib/data'
import type { Database } from '@/lib/database'

type Challenge = Database['public']['Tables']['challenges']['Row']
type ChallengeTask = Database['public']['Tables']['challenge_tasks']['Row']
type ChallengeStatus = Challenge['status']
type TaskType = ChallengeTask['task_type']

const STATUS_LABELS: Record<ChallengeStatus, string> = {
  draft: 'Draft',
  active: 'Active',
  completed: 'Completed',
  archived: 'Archived',
}

const TASK_TYPE_LABELS: Record<TaskType, string> = {
  read: 'Read',
  watch: 'Watch',
  reflect: 'Reflect',
  submit: 'Submit',
  quiz: 'Quiz',
}

interface ChallengeFormData {
  title: string
  description: string
  programme_id: string
  cohort_id: string | null
  duration_days: number
  status: ChallengeStatus
  starts_at: string | null
  ends_at: string | null
}

interface TaskFormData {
  day_number: number
  title: string
  prompt: string
  task_type: TaskType
  due_offset_hours: number
}

export function AdminChallengesPage() {
  const [challenges, setChallenges] = React.useState<Challenge[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [taskOpen, setTaskOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Challenge | null>(null)
  const [editingTask, setEditingTask] = React.useState<ChallengeTask | null>(null)
  const [selectedChallenge, setSelectedChallenge] = React.useState<Challenge | null>(null)
  const [tasks, setTasks] = React.useState<ChallengeTask[]>([])
  const [form, setForm] = React.useState<ChallengeFormData>({
    title: '',
    description: '',
    programme_id: '',
    cohort_id: null,
    duration_days: 30,
    status: 'draft',
    starts_at: null,
    ends_at: null,
  })
  const [taskForm, setTaskForm] = React.useState<TaskFormData>({
    day_number: 1,
    title: '',
    prompt: '',
    task_type: 'read',
    due_offset_hours: 24,
  })
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)
  const [taskSaving, setTaskSaving] = React.useState(false)

  React.useEffect(() => {
    loadChallenges()
  }, [])

  async function loadChallenges() {
    setLoading(true)
    setError(null)
    try {
      const { challenges: data } = await getChallenges()
      setChallenges(data)
    } catch {
      setError('Failed to load challenges.')
    } finally {
      setLoading(false)
    }
  }

  async function openCreate() {
    setEditing(null)
    setForm({
      title: '',
      description: '',
      programme_id: '',
      cohort_id: null,
      duration_days: 30,
      status: 'draft',
      starts_at: null,
      ends_at: null,
    })
    setFormErrors({})
    setOpen(true)
  }

  function openEdit(challenge: Challenge) {
    setEditing(challenge)
    setForm({
      title: challenge.title,
      description: challenge.description ?? '',
      programme_id: challenge.programme_id,
      cohort_id: challenge.cohort_id ?? null,
      duration_days: challenge.duration_days,
      status: challenge.status,
      starts_at: challenge.starts_at ?? null,
      ends_at: challenge.ends_at ?? null,
    })
    setFormErrors({})
    setOpen(true)
  }

  async function saveChallenge() {
    if (!form.title?.trim()) {
      setFormErrors({ ...formErrors, title: 'Title is required' })
      return
    }
    if (!form.programme_id?.trim()) {
      setFormErrors({ ...formErrors, programme_id: 'Programme is required' })
      return
    }
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        description: form.description || null,
        programme_id: form.programme_id,
        cohort_id: form.cohort_id || null,
        duration_days: form.duration_days,
        status: form.status,
        starts_at: form.starts_at || null,
        ends_at: form.ends_at || null,
      }
      if (editing) {
        const { error } = await updateChallenge(editing.id, payload as never)
        if (error) throw new Error(error)
      } else {
        const { error } = await createChallenge(payload as never)
        if (error) throw new Error(error)
      }
      setOpen(false)
      await loadChallenges()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save challenge.')
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(challenge: Challenge, nextStatus: ChallengeStatus) {
    try {
      const { error } = await updateChallenge(challenge.id, { status: nextStatus } as never)
      if (error) throw new Error(error)
      await loadChallenges()
    } catch {
      setError('Failed to update challenge status.')
    }
  }

  async function removeChallenge(challenge: Challenge) {
    if (!window.confirm(`Archive challenge "${challenge.title}"?`)) return
    try {
      const { error } = await deleteChallenge(challenge.id)
      if (error) throw new Error(error)
      await loadChallenges()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to archive challenge.')
    }
  }

  async function openTaskCreate(challenge: Challenge) {
    setSelectedChallenge(challenge)
    setEditingTask(null)
    setTaskForm({ day_number: 1, title: '', prompt: '', task_type: 'read', due_offset_hours: 24 })
    setTaskOpen(true)
  }

  function openTaskEdit(task: ChallengeTask) {
    setEditingTask(task)
    setTaskForm({
      day_number: task.day_number,
      title: task.title,
      prompt: task.prompt,
      task_type: task.task_type,
      due_offset_hours: task.due_offset_hours,
    })
    setTaskOpen(true)
  }

  async function loadTasks(challenge: Challenge) {
    setSelectedChallenge(challenge)
    try {
      const { tasks: data } = await getChallengeTasks(challenge.id)
      setTasks(data)
    } catch {
      setError('Failed to load tasks.')
    }
  }

  async function saveTask() {
    if (!selectedChallenge) return
    if (!taskForm.title?.trim() || !taskForm.prompt?.trim()) {
      setError('Title and prompt are required.')
      return
    }
    setTaskSaving(true)
    try {
      const payload = {
        challenge_id: selectedChallenge.id,
        day_number: taskForm.day_number,
        title: taskForm.title,
        prompt: taskForm.prompt,
        task_type: taskForm.task_type,
        due_offset_hours: taskForm.due_offset_hours,
      }
      if (editingTask) {
        const { error } = await updateChallengeTask(editingTask.id, payload as never)
        if (error) throw new Error(error)
      } else {
        const { error } = await createChallengeTask(payload as never)
        if (error) throw new Error(error)
      }
      setTaskOpen(false)
      await loadTasks(selectedChallenge)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save task.')
    } finally {
      setTaskSaving(false)
    }
  }

  async function removeTask(task: ChallengeTask) {
    if (!window.confirm(`Remove task "Day ${task.day_number} - ${task.title}"?`)) return
    try {
      const { error } = await deleteChallengeTask(task.id)
      if (error) throw new Error(error)
      await loadTasks(selectedChallenge as Challenge)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to remove task.')
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Challenges" title="Loading challenges…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading challenges…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Challenges"
        title="Challenges"
        description="Manage 30-day challenges and their daily tasks."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} disabled={saving}>
            New challenge
          </Button>
        }
      />

      {error && (
        <Alert variant="error" title="Error" onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {challenges.length === 0 ? (
          <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
            <p className="text-slate-500 text-sm">No challenges yet. Create your first challenge.</p>
          </div>
        ) : (
          challenges.map((challenge) => (
            <Card key={challenge.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => loadTasks(challenge)}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-semibold text-navy-900">{challenge.title}</h3>
                  <p className="text-xs text-slate-500 truncate max-w-[220px]">
                    Challenge {challenge.duration_days}-day
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); openEdit(challenge) }}
                    aria-label={`Edit ${challenge.title}`}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {challenge.description && (
                <p className="text-sm text-slate-600 line-clamp-2 mb-3">{challenge.description}</p>
              )}
              <div className="flex items-center justify-between mb-2">
                <Badge variant={challenge.status === 'active' ? 'success' : 'default'}>
                  {STATUS_LABELS[challenge.status]}
                </Badge>
                <span className="text-xs text-slate-500">
                  {challenge.programme_id} · {challenge.cohort_id || '—'}
                </span>
              </div>
              <div className="flex gap-2">
                {challenge.status === 'active' ? (
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); toggleStatus(challenge, 'completed') }}>
                    Complete
                  </Button>
                ) : (
                  <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); toggleStatus(challenge, 'active') }}>
                    Activate
                  </Button>
                )}
                <Button
                  variant="danger"
                  size="sm"
                  onClick={(e) => { e.stopPropagation(); removeChallenge(challenge) }}
                  disabled={challenge.status === 'active'}
                >
                  Archive
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {selectedChallenge && (
        <section className="border-t border-slate-200 pt-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-navy-900">
                Tasks — {selectedChallenge.title}
              </h2>
              <p className="text-sm text-slate-500">
                Daily tasks for the {selectedChallenge.duration_days}-day challenge
              </p>
            </div>
            <Button
              onClick={() => openTaskCreate(selectedChallenge)}
              leftIcon={<Plus className="h-4 w-4" />}
              disabled={taskSaving}
            >
              Add task
            </Button>
          </div>

          <div className="overflow-auto rounded-md border border-slate-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="[&_tr]:border-b border-slate-200">
                  <th className="h-11 px-4 text-left font-medium text-slate-600">Day</th>
                  <th className="h-11 px-4 text-left font-medium text-slate-600">Title</th>
                  <th className="h-11 px-4 text-left font-medium text-slate-600">Type</th>
                  <th className="h-11 px-4 text-left font-medium text-slate-600">Due offset</th>
                  <th className="h-11 px-4 text-right font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-slate-500">
                      No tasks yet. Add your first task.
                    </td>
                  </tr>
                ) : (
                  tasks.map((task) => (
                    <tr key={task.id} className="border-b border-slate-200 hover:bg-slate-50/50">
                      <td className="p-4">{task.day_number}</td>
                      <td className="p-4">{task.title}</td>
                      <td className="p-4">
                        <Badge variant="default">{TASK_TYPE_LABELS[task.task_type]}</Badge>
                      </td>
                      <td className="p-4">{task.due_offset_hours}h</td>
                      <td className="p-4 text-right flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); openTaskEdit(task) }}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); removeTask(task) }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Dialog
        open={open}
        onDismiss={() => setOpen(false)}
        title={editing ? 'Edit challenge' : 'New challenge'}
        description={editing ? 'Update challenge details.' : 'Create a new 30-day challenge.'}
        className="max-w-2xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); saveChallenge() }}>
          <div className="space-y-4">
            <Input
              label="Title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              error={formErrors.title}
            />
            <Textarea
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <Input
              label="Programme ID"
              required
              value={form.programme_id}
              onChange={(e) => setForm({ ...form, programme_id: e.target.value })}
              error={formErrors.programme_id}
              helperText="ID of the programme this challenge belongs to"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Cohort ID (optional)"
                value={form.cohort_id ?? ''}
                onChange={(e) => setForm({ ...form, cohort_id: e.target.value || null })}
                helperText="Leave blank for a programme-wide challenge"
              />
              <Input
                label="Duration (days)"
                type="number"
                value={String(form.duration_days)}
                onChange={(e) => setForm({ ...form, duration_days: Number(e.target.value) || 30 })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Starts at"
                type="datetime-local"
                value={form.starts_at ?? ''}
                onChange={(e) => setForm({ ...form, starts_at: e.target.value || null })}
              />
              <Input
                label="Ends at"
                type="datetime-local"
                value={form.ends_at ?? ''}
                onChange={(e) => setForm({ ...form, ends_at: e.target.value || null })}
              />
            </div>
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as ChallengeStatus })}
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </Select>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} isLoading={saving}>
              {editing ? 'Save changes' : 'Create challenge'}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={taskOpen}
        onDismiss={() => setTaskOpen(false)}
        title={editingTask ? 'Edit task' : 'New task'}
        description={`Daily task for ${selectedChallenge?.title}`}
        className="max-w-2xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); saveTask() }}>
          <div className="space-y-4">
            <Input
              label="Day number"
              required
              type="number"
              value={String(taskForm.day_number)}
              onChange={(e) => setTaskForm({ ...taskForm, day_number: Number(e.target.value) || 1 })}
            />
            <Input
              label="Title"
              required
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
            />
            <Textarea
              label="Prompt"
              required
              value={taskForm.prompt}
              onChange={(e) => setTaskForm({ ...taskForm, prompt: e.target.value })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Task type"
                required
                value={taskForm.task_type}
                onChange={(e) => setTaskForm({ ...taskForm, task_type: e.target.value as TaskType })}
              >
                <option value="read">Read</option>
                <option value="watch">Watch</option>
                <option value="reflect">Reflect</option>
                <option value="submit">Submit</option>
                <option value="quiz">Quiz</option>
              </Select>
              <Input
                label="Due offset (hours)"
                type="number"
                value={String(taskForm.due_offset_hours)}
                onChange={(e) => setTaskForm({ ...taskForm, due_offset_hours: Number(e.target.value) || 24 })}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setTaskOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={taskSaving} isLoading={taskSaving}>
              {editingTask ? 'Save task' : 'Add task'}
            </Button>
          </div>
        </form>
      </Dialog>

    </PageLayout>
  )
}
