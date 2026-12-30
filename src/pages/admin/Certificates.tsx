import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Plus, Trash2, Save, Award } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'
import { Card } from '@/components/ui/Card'
import { getPortfolioItems } from '@/lib/data'
import type { Database } from '@/lib/database'

type PortfolioItem = Database['public']['Tables']['portfolio_items']['Row']

const STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  issued: 'Issued',
  archived: 'Archived',
}

export function AdminCertificatesPage() {
  const [items, setItems] = React.useState<PortfolioItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<PortfolioItem | null>(null)
  const [form, setForm] = React.useState<Partial<PortfolioItem>>({})
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    loadItems()
  }, [])

  async function loadItems() {
    setLoading(true)
    setError(null)
    try {
      const { items: data } = await getPortfolioItems('profile-1')
      setItems(data)
    } catch {
      setError('Failed to load certificates.')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm({ title: '', description: '', assessment_id: null })
    setFormErrors({})
    setOpen(true)
  }

  function openEdit(item: PortfolioItem) {
    setEditing(item)
    setForm({ ...item })
    setFormErrors({})
    setOpen(true)
  }

  async function saveItem() {
    const errors: Record<string, string> = {}
    if (!form.title?.trim()) errors.title = 'Title is required'
    setFormErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    try {
      if (editing) {
        setItems((prev) =>
          prev.map((i) => (i.id === editing.id ? { ...editing, ...form } : i)),
        )
      } else {
        const newItem: PortfolioItem = {
          ...(form as Omit<PortfolioItem, 'id' | 'created_at' | 'updated_at' | 'profile_id'>),
          id: 'port-' + Date.now(),
          profile_id: 'profile-1',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        setItems((prev) => [newItem, ...prev])
      }
      setOpen(false)
      await loadItems()
    } catch {
      setError('Failed to save certificate.')
    } finally {
      setSaving(false)
    }
  }

  async function removeItem(item: PortfolioItem) {
    if (!window.confirm(`Remove certificate "${item.title}"?`)) return
    setItems((prev) => prev.filter((i) => i.id !== item.id))
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Certificates" title="Loading certificates…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading certificates…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Certificates"
        title="Badges & Certificates"
        description="Manage issued badges and learner certificates."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} disabled={saving}>
            New certificate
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
        {items.length === 0 ? (
          <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
            <p className="text-slate-500 text-sm">No certificates yet. Issue your first certificate.</p>
          </div>
        ) : (
          items.map((item) => (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-warm-100 text-warm-700 shrink-0 mb-3">
                    <Award className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-navy-900">{item.title}</h3>
                  <p className="text-xs text-slate-500 truncate max-w-[220px]">
                    {item.description ?? 'No description'}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(item)} aria-label={`Edit ${item.title}`}>
                    <Save className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => removeItem(item)} aria-label={`Remove ${item.title}`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between mb-2">
                <Badge variant="default">{STATUS_LABELS['issued']}</Badge>
                <Link to={`/admin/certificates/${item.id}`}>
                  <Button variant="ghost" size="sm">View</Button>
                </Link>
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog
        open={open}
        onDismiss={() => setOpen(false)}
        title={editing ? 'Edit certificate' : 'New certificate'}
        description={editing ? 'Update certificate details.' : 'Issue a new learner certificate.'}
      >
        <form onSubmit={(e) => { e.preventDefault(); saveItem() }}>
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
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} isLoading={saving}>
              {editing ? 'Save changes' : 'Issue certificate'}
            </Button>
          </div>
        </form>
      </Dialog>
    </PageLayout>
  )
}
