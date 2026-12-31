import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Plus, Trash2, Save } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'
import {
  getAdminEnrolments,
  createEnrolment,
  updateEnrolment,
  deleteEnrolment,
  type Enrolment,
} from '@/lib/data'

type EnrolmentStatus = 'active' | 'suspended' | 'completed' | 'withdrawn' | 'refunded'

const STATUS_LABELS: Record<EnrolmentStatus, string> = {
  active: 'Active',
  suspended: 'Suspended',
  completed: 'Completed',
  withdrawn: 'Withdrawn',
  refunded: 'Refunded',
}

const STATUS_VARIANTS: Record<EnrolmentStatus, 'default' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'outline'> = {
  active: 'success',
  suspended: 'warning',
  completed: 'default',
  withdrawn: 'error',
  refunded: 'error',
}

export function AdminEnrolmentsPage() {
  const [enrolments, setEnrolments] = React.useState<Enrolment[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Enrolment | null>(null)
  const [form, setForm] = React.useState<Partial<Enrolment>>({})
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    loadEnrolments()
  }, [])

  async function loadEnrolments() {
    setLoading(true)
    setError(null)
    try {
      const { enrolments: data, error } = await getAdminEnrolments()
      if (error) {
        setError(error)
        return
      }
      setEnrolments(data)
    } catch {
      setError('Failed to load enrolments.')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm({ student_id: '', programme_id: '', cohort_id: '', enrolment_reference: '', status: 'active' })
    setFormErrors({})
    setOpen(true)
  }

  function openEdit(enrolment: Enrolment) {
    setEditing(enrolment)
    setForm({ ...enrolment })
    setFormErrors({})
    setOpen(true)
  }

  async function saveEnrolment() {
    const errors: Record<string, string> = {}
    if (!form.student_id?.trim()) errors.student_id = 'Student ID is required'
    if (!form.programme_id?.trim()) errors.programme_id = 'Programme is required'
    if (!form.enrolment_reference?.trim()) errors.enrolment_reference = 'Reference is required'
    setFormErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    try {
      const payload = {
        profile_id: form.student_id,
        programme_id: form.programme_id,
        cohort_id: form.cohort_id || null,
        enrolment_reference: form.enrolment_reference,
        status: form.status,
        enrolled_at: form.enrolled_at || new Date().toISOString(),
        completed_at: form.completed_at || null,
      }
      if (editing) {
        const { error } = await updateEnrolment(editing.id, payload as never)
        if (error) throw new Error(error)
      } else {
        const { error } = await createEnrolment(payload as never)
        if (error) throw new Error(error)
      }
      setOpen(false)
      await loadEnrolments()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save enrolment.')
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(enrolment: Enrolment, nextStatus: EnrolmentStatus) {
    try {
      const { error } = await updateEnrolment(enrolment.id, { status: nextStatus } as never)
      if (error) throw new Error(error)
      await loadEnrolments()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update status.')
    }
  }

  async function removeEnrolment(enrolment: Enrolment) {
    if (!window.confirm(`Remove enrolment "${enrolment.enrolment_reference}"?`)) return
    try {
      const { error } = await deleteEnrolment(enrolment.id)
      if (error) throw new Error(error)
      await loadEnrolments()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to remove enrolment.')
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Enrolments" title="Loading enrolments…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading enrolments…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Enrolments"
        title="Enrolments"
        description="Manage student enrolments into programmes and cohorts."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} disabled={saving}>
            New enrolment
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
              <th className="h-11 px-4 text-left font-medium text-slate-600">Reference</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Student</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Programme</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Cohort</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Status</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Enrolled</th>
              <th className="h-11 px-4 text-right font-medium text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {enrolments.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500 text-sm">
                  No enrolments yet. Create your first enrolment.
                </td>
              </tr>
            ) : (
              enrolments.map((enrolment) => (
                <tr key={enrolment.id} className="hover:bg-slate-50/50">
                  <td className="p-4 text-sm text-navy-900">{enrolment.enrolment_reference}</td>
                  <td className="p-4 text-sm text-slate-600">{enrolment.student_id}</td>
                  <td className="p-4 text-sm text-slate-600">{enrolment.programme_id}</td>
                  <td className="p-4 text-sm text-slate-600">{enrolment.cohort_id || '—'}</td>
                  <td className="p-4">
                    <Badge variant={STATUS_VARIANTS[enrolment.status as EnrolmentStatus]}>
                      {STATUS_LABELS[enrolment.status as EnrolmentStatus]}
                    </Badge>
                  </td>
                  <td className="p-4 text-sm text-slate-500">
                    {new Date(enrolment.enrolled_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right flex gap-2 justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(enrolment)}
                      aria-label={`Edit ${enrolment.enrolment_reference}`}
                    >
                      <Save className="h-4 w-4" />
                    </Button>
                    <div className="flex flex-col gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateStatus(enrolment, enrolment.status === 'active' ? 'suspended' : 'active')}
                        disabled={enrolment.status === 'completed' || enrolment.status === 'refunded'}
                      >
                        {enrolment.status === 'active' ? 'Suspend' : 'Reactivate'}
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => removeEnrolment(enrolment)}
                        disabled={enrolment.status === 'refunded'}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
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
        title={editing ? 'Edit enrolment' : 'New enrolment'}
        description={editing ? 'Update enrolment details.' : 'Create a new student enrolment.'}
        className="max-w-2xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); saveEnrolment() }}>
          <div className="space-y-4">
            <Input
              label="Student ID"
              required
              value={form.student_id ?? ''}
              onChange={(e) => setForm({ ...form, student_id: e.target.value })}
              error={formErrors.student_id}
            />
            <Input
              label="Programme ID"
              required
              value={form.programme_id ?? ''}
              onChange={(e) => setForm({ ...form, programme_id: e.target.value })}
              error={formErrors.programme_id}
            />
            <Input
              label="Cohort ID"
              value={form.cohort_id ?? ''}
              onChange={(e) => setForm({ ...form, cohort_id: e.target.value || undefined })}
            />
            <Input
              label="Enrolment Reference"
              required
              value={form.enrolment_reference ?? ''}
              onChange={(e) => setForm({ ...form, enrolment_reference: e.target.value })}
              error={formErrors.enrolment_reference}
              helperText="Unique reference for this enrolment"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <select
                value={form.status ?? 'active'}
                onChange={(e) => setForm({ ...form, status: e.target.value as EnrolmentStatus })}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-warm-500 focus:border-transparent outline-none"
              >
                {Object.entries(STATUS_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
              <Input
                label="Completed at (optional)"
                type="date"
                value={form.completed_at ?? ''}
                onChange={(e) => setForm({ ...form, completed_at: e.target.value || null })}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} isLoading={saving}>
              {editing ? 'Save changes' : 'Create enrolment'}
            </Button>
          </div>
        </form>
      </Dialog>
    </PageLayout>
  )
}
