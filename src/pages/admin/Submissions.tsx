import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Plus, Trash2, Edit2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'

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

interface Submission {
  id: string
  student_id: string
  assessment_id: string
  title: string
  status: SubmissionStatus
  score_pct: number | null
  submitted_at: string
  file_count: number
}

const MOCK_SUBMISSIONS: Submission[] = [
  {
    id: 'sub-1',
    student_id: 'IDP-2024-00123',
    assessment_id: 'asm-1',
    title: 'NDPA Foundations Assessment — Attempt 1',
    status: 'submitted',
    score_pct: null,
    submitted_at: '2025-01-10T09:00:00Z',
    file_count: 1,
  },
  {
    id: 'sub-2',
    student_id: 'IDP-2024-00124',
    assessment_id: 'asm-1',
    title: 'NDPA Foundations Assessment — Attempt 1',
    status: 'graded',
    score_pct: 78,
    submitted_at: '2025-01-09T14:30:00Z',
    file_count: 1,
  },
  {
    id: 'sub-3',
    student_id: 'IDP-2024-00125',
    assessment_id: 'asm-1',
    title: 'NDPA Foundations Assessment — Attempt 1',
    status: 'returned',
    score_pct: 55,
    submitted_at: '2025-01-08T11:15:00Z',
    file_count: 1,
  },
]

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
      setSubmissions(MOCK_SUBMISSIONS)
    } catch {
      setError('Failed to load submissions.')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm({ student_id: '', assessment_id: '', title: '', status: 'submitted' })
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
    if (!form.student_id?.trim()) errors.student_id = 'Student ID is required'
    if (!form.assessment_id?.trim()) errors.assessment_id = 'Assessment is required'
    if (!form.title?.trim()) errors.title = 'Title is required'
    setFormErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    try {
      if (editing) {
        setSubmissions((prev) =>
          prev.map((s) => (s.id === editing.id ? { ...editing, ...form } : s)),
        )
      } else {
        const newSubmission: Submission = {
          ...(form as Omit<Submission, 'id'>),
          id: 'sub-' + Date.now(),
          score_pct: null,
          submitted_at: new Date().toISOString(),
          file_count: 0,
        }
        setSubmissions((prev) => [newSubmission, ...prev])
      }
      setOpen(false)
      await loadSubmissions()
    } catch {
      setError('Failed to save submission.')
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(submission: Submission, nextStatus: SubmissionStatus) {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === submission.id ? { ...s, status: nextStatus } : s)),
    )
  }

  async function removeSubmission(submission: Submission) {
    if (!window.confirm(`Remove submission "${submission.title}"?`)) return
    setSubmissions((prev) => prev.filter((s) => s.id !== submission.id))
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
        description="View and manage student assessment submissions."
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
              <th className="h-11 px-4 text-left font-medium text-slate-600">Title</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Status</th>
              <th className="h-11 px-4 text-right font-medium text-slate-600">Score</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Submitted</th>
              <th className="h-11 px-4 text-right font-medium text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {submissions.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500 text-sm">
                  No submissions yet. Record your first submission.
                </td>
              </tr>
            ) : (
              submissions.map((submission) => (
                <tr key={submission.id} className="hover:bg-slate-50/50">
                  <td className="p-4 text-sm text-navy-900">{submission.student_id}</td>
                  <td className="p-4 text-sm text-slate-600">{submission.assessment_id}</td>
                  <td className="p-4 text-sm text-slate-600 truncate max-w-[250px]">{submission.title}</td>
                  <td className="p-4">
                    <Badge variant={STATUS_VARIANTS[submission.status]}>
                      {STATUS_LABELS[submission.status]}
                    </Badge>
                  </td>
                  <td className="p-4 text-sm text-right text-navy-900">
                    {submission.score_pct !== null ? `${submission.score_pct}%` : '—'}
                  </td>
                  <td className="p-4 text-sm text-slate-500">
                    {new Date(submission.submitted_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right flex gap-2 justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(submission)}
                      aria-label={`Edit ${submission.title}`}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateStatus(submission, submission.status === 'submitted' ? 'graded' : 'submitted')}
                    >
                      {submission.status === 'submitted' ? 'Mark graded' : 'Reopen'}
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => removeSubmission(submission)} aria-label={`Remove ${submission.title}`}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog
        open={open}
        onDismiss={() => setOpen(false)}
        title={editing ? 'Edit submission' : 'New submission'}
        description={editing ? 'Update submission details.' : 'Record a new student submission.'}
      >
        <form onSubmit={(e) => { e.preventDefault(); saveSubmission() }}>
          <div className="space-y-4">
            <Input
              label="Student ID"
              required
              value={form.student_id ?? ''}
              onChange={(e) => setForm({ ...form, student_id: e.target.value })}
              error={formErrors.student_id}
            />
            <Input
              label="Assessment ID"
              required
              value={form.assessment_id ?? ''}
              onChange={(e) => setForm({ ...form, assessment_id: e.target.value })}
              error={formErrors.assessment_id}
            />
            <Input
              label="Title"
              required
              value={form.title ?? ''}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              error={formErrors.title}
            />
            <select
              value={form.status ?? 'submitted'}
              onChange={(e) => setForm({ ...form, status: e.target.value as SubmissionStatus })}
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
