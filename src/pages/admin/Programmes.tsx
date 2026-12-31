import * as React from 'react'
import { Plus, Trash2, Save } from 'lucide-react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge, Alert } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'
import { Card } from '@/components/ui/Card'
import {
  getAdminProgrammes,
  createProgramme,
  updateProgramme,
  deleteProgramme,
} from '@/lib/data'
import type { Database } from '@/lib/database'

type Programme = Database['public']['Tables']['programmes']['Row']
type Status = 'draft' | 'published' | 'archived'

const STATUS_LABELS: Record<Status, string> = {
  draft: 'Draft',
  published: 'Published',
  archived: 'Archived',
}

const STATUS_VARIANTS: Record<Status, BadgeProps['variant']> = {
  draft: 'default',
  published: 'success',
  archived: 'outline',
}

interface BadgeProps {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'outline'
}

export function AdminProgrammesPage() {
  const [programmes, setProgrammes] = React.useState<Programme[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Programme | null>(null)
  const [form, setForm] = React.useState<Partial<Programme>>({})
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    loadProgrammes()
  }, [])

  async function loadProgrammes() {
    setLoading(true)
    setError(null)
    try {
      const { programmes: data, error } = await getAdminProgrammes()
      if (error) {
        setError(error)
        return
      }
      setProgrammes(data)
    } catch {
      setError('Failed to load programmes.')
    } finally {
      setLoading(false)
    }
  }

  function validateForm(): boolean {
    const errors: Record<string, string> = {}
    if (!form.title?.trim()) errors.title = 'Title is required'
    if (!form.slug?.trim()) errors.slug = 'Slug is required'
    else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug))
      errors.slug = 'Use lowercase, numbers, and hyphens only'
    if (form.price !== undefined && form.price !== null && form.price < 0)
      errors.price = 'Price must be positive'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  function openCreate() {
    setEditing(null)
    setForm({ title: '', slug: '', description: '', status: 'draft', price: null, currency: 'NGN' })
    setFormErrors({})
    setOpen(true)
  }

  function openEdit(programme: Programme) {
    setEditing(programme)
    setForm({ ...programme })
    setFormErrors({})
    setOpen(true)
  }

  async function saveProgramme() {
    if (!validateForm()) return
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        slug: form.slug,
        description: form.description,
        status: form.status,
        price: form.price,
        currency: form.currency,
      }
      if (editing) {
        const { error } = await updateProgramme(editing.id, payload as never)
        if (error) throw new Error(error)
      } else {
        const { error } = await createProgramme(payload as never)
        if (error) throw new Error(error)
      }
      setOpen(false)
      await loadProgrammes()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save programme.')
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(programme: Programme, nextStatus: Status) {
    try {
      const { error } = await updateProgramme(programme.id, { status: nextStatus } as never)
      if (error) throw new Error(error)
      await loadProgrammes()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update status.')
    }
  }

  async function archiveProgramme(programme: Programme) {
    if (!window.confirm(`Archive "${programme.title}"?`)) return
    try {
      const { error } = await deleteProgramme(programme.id)
      if (error) throw new Error(error)
      await loadProgrammes()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to archive programme.')
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Programmes" title="Loading programmes…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading programmes…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Programmes"
        title="Programmes"
        description="Create and manage academic programmes. Drafts are hidden from students."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} disabled={saving}>
            New programme
          </Button>
        }
      />

      {error && (
        <Alert variant="error" title="Error" onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {programmes.length === 0 ? (
          <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
            <p className="text-slate-500 text-sm">No programmes yet. Create your first programme.</p>
          </div>
        ) : (
          programmes.map((programme) => (
            <Card key={programme.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-semibold text-navy-900">{programme.title}</h3>
                  <p className="text-xs text-slate-500 truncate max-w-[220px]">
                    {programme.slug}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(programme)}
                    aria-label={`Edit ${programme.title}`}
                  >
                    <Save className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => archiveProgramme(programme)}
                    aria-label={`Archive ${programme.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {programme.description && (
                <p className="text-sm text-slate-600 line-clamp-2 mb-3">{programme.description}</p>
              )}
              <div className="flex items-center justify-between mb-2">
                <Badge variant={STATUS_VARIANTS[programme.status as Status]}>
                  {STATUS_LABELS[programme.status as Status]}
                </Badge>
                <span className="text-xs text-slate-500">
                  {programme.price != null ? `₦${programme.price.toLocaleString()}` : '—'}
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    toggleStatus(
                      programme,
                      programme.status === 'published' ? 'draft' : 'published',
                    )}
                  disabled={programme.status === 'archived'}
                >
                  {programme.status === 'published' ? 'Unpublish' : 'Publish'}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => archiveProgramme(programme)}
                  disabled={programme.status === 'archived'}
                >
                  Archive
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog open={open} onDismiss={() => setOpen(false)} title={editing ? 'Edit programme' : 'New programme'} description={editing ? 'Update programme details.' : 'Create a new academic programme.'} className="max-w-2xl">
        <form onSubmit={(e) => { e.preventDefault(); saveProgramme() }}>
          <div className="space-y-4">
            <Input
              label="Title"
              required
              value={form.title ?? ''}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              error={formErrors.title}
            />
            <Input
              label="Slug"
              required
              value={form.slug ?? ''}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              error={formErrors.slug}
              helperText="Lowercase, numbers, hyphens only"
            />
            <Input
              label="Description"
              value={form.description ?? ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Price (NGN)"
                type="number"
                value={form.price != null ? String(form.price) : ''}
                onChange={(e) => {
                  const v = e.target.value
                  setForm({ ...form, price: v === '' ? null : Number(v) })}
                }
                error={formErrors.price}
              />
              <Input
                label="Currency"
                value={form.currency ?? 'NGN'}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} isLoading={saving}>
              {editing ? 'Save changes' : 'Create programme'}
            </Button>
          </div>
        </form>
      </Dialog>
    </PageLayout>
  )
}
