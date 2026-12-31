import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Plus, Trash2, Edit2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'
import {
  getAdminSubmissions,
  createSubmission,
  updateSubmission,
  deleteSubmission,
  type Submission,
} from '@/lib/data'

type SubmissionStatus = 'submitted' | 'graded' | 'returned'

const STATUS_LABELS: Record<SubmissionStatus, string> = {
  submitted: 'Submitted',
  graded: 'Graded',
  returned: 'Returned',
}

const STATUS_VARIANTS: Record<SubmissionStatus, 'default' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'outline'> = {
  submitted: 'warning',
  graded: 'success',
  returned: 'default',
}

function deriveStatus(submission: Submission): SubmissionStatus {
  if (submission.passed) return 'graded'
  if (submission.score_pct != null) return 'returned'
  return 'submitted'
}

export function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = React.useState<Submission[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Submission | null>(null)
  const [form, setForm] = React.useState<Partial<Submission>>({})
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    loadSubmissions()
  }, [])

  async function loadSubmissions() {
    setLoading(true)
    setError(null)
    try {
      const { submissions: data, error } = await getAdminSubmissions()
      if (error) {
        setError(error)
        return
      }
      setSubmissions(data)
    } catch {
      setError('Failed to load submissions.')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm({ profile_id: '', assessment_id: '', attempt_number: 1, started_at: new Date().toISOString(), passed: false, score_pct: null })
    setFormErrors({})
    setOpen(true)
  }

  function openEdit(submission: Submission) {
    setEditing(submission)
    setForm({ ...submission })
    setFormErrors({})
    setOpen(true)
  }

  async function saveSubmission() {
    const errors: Record<string, string> = {}
    if (!form.profile_id?.trim()) errors.profile_id = 'Student ID is required'
    if (!form.assessment_id?.trim()) errors.assessment_id = 'Assessment is required'
    setFormErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    try {
      const payload = {
        profile_id: form.profile_id,
        assessment_id: form.assessment_id,
        attempt_number: form.attempt_number ?? 1,
        started_at: form.started_at || new Date().toISOString(),
        completed_at: form.completed_at || null,
        score_pct: form.score_pct ?? null,
        passed: form.passed ?? false,
      }
      if (editing) {
        const { error } = await updateSubmission(editing.id, payload as never)
        if (error) throw new Error(error)
      } else {
        const { error } = await createSubmission(payload as never)
        if (error) throw new Error(error)
      }
      setOpen(false)
      await loadSubmissions()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save submission.')
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(submission: Submission, nextStatus: SubmissionStatus) {
    const passed = nextStatus === 'graded'
    const score_pct = nextStatus === 'returned' ? submission.score_pct : null
    try {
      const { error } = await updateSubmission(submission.id, { passed, score_pct, completed_at: new Date().toISOString() } as never)
      if (error) throw new Error(error)
      await loadSubmissions()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update status.')
    }
  }

  async function removeSubmission(submission: Submission) {
    if (!window.confirm(`Remove submission attempt #${submission.attempt_number}?`)) return
    try {
      const { error } = await deleteSubmission(submission.id)
      if (error) throw new Error(error)
      await loadSubmissions()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to remove submission.')
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Submissions" title="Loading submissions…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading submissions…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Submissions"
        title="Submissions"
        description="View and manage student assessment submission attempts."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} disabled={saving}>
            New submission
          </Button>
        }
      />

      {error && (
        <div
          className="rounded-lg border border-error/20 bg-errorLight p-4 text-error-dark text-sm"
        >
          {error}
        </div>
      )}

      <div className="overflow-auto rounded-md border border-slate-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="[&_tr]:border-b border-slate-200">
              <th className="h-11 px-4 text-left font-medium text-slate-600">Student</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Assessment</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Attempt</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Status</th>
              <th className="h-11 px-4 text-right font-medium text-slate-600">Score</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Started</th>
              <th className="h-11 px-4 text-right font-medium text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {submissions.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500 text-sm">
                  No submissions yet. Record your first submission attempt.
                </td>
              </tr>
            ) : (
              submissions.map((submission) => {
                const status = deriveStatus(submission)
                return (
                  <tr key={submission.id} className="hover:bg-slate-50/50">
                    <td className="p-4 text-sm text-navy-900">{submission.profile_id}</td>
                    <td className="p-4 text-sm text-slate-600">{submission.assessment_id}</td>
                    <td className="p-4 text-sm text-slate-600">#{submission.attempt_number}</td>
                    <td className="p-4">
                      <Badge variant={STATUS_VARIANTS[status]}>
                        {STATUS_LABELS[status]}
                      </Badge>
                    </td>
                    <td className="p-4 text-sm text-right text-navy-900">
                      {submission.score_pct !== null ? `${submission.score_pct}%` : '—'}
                    </td>
                    <td className="p-4 text-sm text-slate-500">
                      {new Date(submission.started_at).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right flex gap-2 justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(submission)}
                        aria-label={`Edit attempt ${submission.attempt_number}`}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateStatus(submission, status === 'submitted' ? 'graded' : 'submitted')}
                      >
                        {status === 'submitted' ? 'Mark graded' : 'Reopen'}
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => removeSubmission(submission)} aria-label={`Remove attempt ${submission.attempt_number}`}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <Dialog
        open={open}
        onDismiss={() => setOpen(false)}
        title={editing ? 'Edit submission' : 'New submission'}
        description={editing ? 'Update submission attempt details.' : 'Record a new student submission attempt.'}
        className="max-w-2xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); saveSubmission() }}>
          <div className="space-y-4">
            <Input
              label="Student ID"
              required
              value={form.profile_id ?? ''}
              onChange={(e) => setForm({ ...form, profile_id: e.target.value })}
              error={formErrors.profile_id}
            />
            <Input
              label="Assessment ID"
              required
              value={form.assessment_id ?? ''}
              onChange={(e) => setForm({ ...form, assessment_id: e.target.value })}
              error={formErrors.assessment_id}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Attempt number"
                type="number"
                required
                value={form.attempt_number != null ? String(form.attempt_number) : ''}
                onChange={(e) => setForm({ ...form, attempt_number: e.target.value === '' ? undefined : Number(e.target.value) })}
              />
              <Input
                label="Score (%)"
                type="number"
                value={form.score_pct != null ? String(form.score_pct) : ''}
                onChange={(e) => setForm({ ...form, score_pct: e.target.value === '' ? null : Number(e.target.value) })}
              />
            </div>
            <select
              value={deriveStatus(editing ?? { ...(form as Submission), passed: false, score_pct: null })}
              onChange={(e) => {
                const next = e.target.value as SubmissionStatus
                setForm((prev) => ({
                  ...prev,
                  passed: next === 'graded',
                  score_pct: next === 'returned' ? (form.score_pct ?? null) : null,
                }))
              }}
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-warm-500 focus:border-transparent outline-none"
            >
              {Object.entries(STATUS_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} isLoading={saving}>
              {editing ? 'Save changes' : 'Record submission'}
            </Button>
          </div>
        </form>
      </Dialog>
    </PageLayout>
  )
}
