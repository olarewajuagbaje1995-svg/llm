import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Plus, Trash2, Edit2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'
import { Card } from '@/components/ui/Card'
import {
  getAdminAssessments,
  createAssessment,
  updateAssessment,
  deleteAssessment,
} from '@/lib/data'
import type { Database } from '@/lib/database'

type Assessment = Database['public']['Tables']['assessments']['Row']

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  published: 'Published',
  archived: 'Archived',
}

export function AdminAssessmentsPage() {
  const [assessments, setAssessments] = React.useState<Assessment[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Assessment | null>(null)
  const [form, setForm] = React.useState<Partial<Assessment>>({})
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    loadAssessments()
  }, [])

  async function loadAssessments() {
    setLoading(true)
    setError(null)
    try {
      const { assessments: data, error } = await getAdminAssessments()
      if (error) {
        setError(error)
        return
      }
      setAssessments(data)
    } catch {
      setError('Failed to load assessments.')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm({ title: '', description: '', pass_threshold_pct: 70, max_attempts: 3 })
    setFormErrors({})
    setOpen(true)
  }

  function openEdit(assessment: Assessment) {
    setEditing(assessment)
    setForm({ ...assessment })
    setFormErrors({})
    setOpen(true)
  }

  async function saveAssessment() {
    const errors: Record<string, string> = {}
    if (!form.title?.trim()) errors.title = 'Title is required'
    if (form.pass_threshold_pct == null || form.pass_threshold_pct < 0 || form.pass_threshold_pct > 100) {
      errors.pass_threshold_pct = 'Pass threshold must be 0–100'
    }
    setFormErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    try {
      const payload = {
        title: form.title,
        description: form.description,
        pass_threshold_pct: form.pass_threshold_pct,
        max_attempts: form.max_attempts,
      }
      if (editing) {
        const { error } = await updateAssessment(editing.id, payload as never)
        if (error) throw new Error(error)
      } else {
        const { error } = await createAssessment(payload as never)
        if (error) throw new Error(error)
      }
      setOpen(false)
      await loadAssessments()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save assessment.')
    } finally {
      setSaving(false)
    }
  }

  async function removeAssessment(assessment: Assessment) {
    if (!window.confirm(`Delete assessment "${assessment.title}"?`)) return
    try {
      const { error } = await deleteAssessment(assessment.id)
      if (error) throw new Error(error)
      await loadAssessments()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete assessment.')
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Assessments" title="Loading assessments…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading assessments…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Assessments"
        title="Assessments"
        description="Manage module scenario assessments."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} disabled={saving}>
            New assessment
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {assessments.length === 0 ? (
          <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
            <p className="text-slate-500 text-sm">No assessments yet. Create your first assessment.</p>
          </div>
        ) : (
          assessments.map((assessment) => (
            <Card key={assessment.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-semibold text-navy-900">{assessment.title}</h3>
                  <p className="text-xs text-slate-500 truncate max-w-[220px]">
                    {assessment.description ?? 'No description'}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(assessment)} aria-label={`Edit ${assessment.title}`}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => removeAssessment(assessment)} aria-label={`Delete ${assessment.title}`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                <div>
                  <p className="text-xs text-slate-500">Pass threshold</p>
                  <p className="text-navy-900">{assessment.pass_threshold_pct}%</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Max attempts</p>
                  <p className="text-navy-900">{assessment.max_attempts}</p>
                </div>
              </div>
              <div className="flex items-center justify-between mb-2">
                <Badge variant="default">{STATUS_LABELS['draft']}</Badge>
                <Link to={`/admin/assessments/${assessment.id}/scenarios`}>
                  <Button variant="ghost" size="sm">Scenarios</Button>
                </Link>
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog
        open={open}
        onDismiss={() => setOpen(false)}
        title={editing ? 'Edit assessment' : 'New assessment'}
        description={editing ? 'Update assessment details.' : 'Create a new module assessment.'}
        className="max-w-2xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); saveAssessment() }}>
          <div className="space-y-4">
            <Input
              label="Title"
              required
              value={form.title ?? ''}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              error={formErrors.title}
            />
            <Input
              label="Description"
              value={form.description ?? ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Pass threshold (%)"
                type="number"
                value={form.pass_threshold_pct != null ? String(form.pass_threshold_pct) : ''}
                onChange={(e) => setForm({ ...form, pass_threshold_pct: e.target.value === '' ? undefined : Number(e.target.value) })}
                error={formErrors.pass_threshold_pct}
              />
              <Input
                label="Max attempts"
                type="number"
                value={form.max_attempts != null ? String(form.max_attempts) : ''}
                onChange={(e) => setForm({ ...form, max_attempts: e.target.value === '' ? undefined : Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} isLoading={saving}>
              {editing ? 'Save changes' : 'Create assessment'}
            </Button>
          </div>
        </form>
      </Dialog>
    </PageLayout>
  )
}
