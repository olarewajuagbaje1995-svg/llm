import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Plus, Trash2, Save, Award, Lock } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'
import { Card } from '@/components/ui/Card'
import {
  getPortfolioItems,
  addPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  type PortfolioItem,
} from '@/lib/data'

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
      setError('Failed to load portfolio items.')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm({ title: '', description: '', artifact_url: '', assessment_id: null })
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
      const payload = {
        title: form.title,
        description: form.description ?? null,
        artifact_url: form.artifact_url ?? null,
        assessment_id: form.assessment_id ?? null,
      }
      if (editing) {
        const { error } = await updatePortfolioItem(editing.id, payload as never)
        if (error) throw new Error(error)
      } else {
        const { error } = await addPortfolioItem('profile-1', payload as never)
        if (error) throw new Error(error)
      }
      setOpen(false)
      await loadItems()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save portfolio item.')
    } finally {
      setSaving(false)
    }
  }

  async function removeItem(item: PortfolioItem) {
    if (!window.confirm(`Remove portfolio item "${item.title}"?`)) return
    try {
      const { error } = await deletePortfolioItem(item.id)
      if (error) throw new Error(error)
      await loadItems()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to remove portfolio item.')
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Portfolio" title="Loading portfolio items…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading portfolio items…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Portfolio"
        title="Learner Portfolio Items"
        description="Manage learner portfolio items. Portfolio items are distinct from certificates — no certificates table exists in the schema."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} disabled={saving}>
            New portfolio item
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

      <Card className="p-4 border border-amber/20 bg-amber/5">
        <div className="flex items-start gap-3">
          <Lock className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-navy-900 text-sm">Portfolio items ≠ certificates</h3>
            <p className="mt-1 text-sm text-slate-600">
              This page manages learner <strong>portfolio items</strong> backed by the{' '}
              <code className="font-mono text-slate-800">portfolio_items</code> table. There is no{' '}
              <code className="font-mono text-slate-800">certificates</code> table in the schema, so
              official certificate issuance, revocation, and QR-code generation are not yet supported.
            </p>
            <ul className="mt-3 text-sm text-slate-600 list-disc list-inside space-y-1">
              <li>
                Add a <code className="font-mono text-slate-800">certificates</code> table to the
                schema before enabling certificate issuance/revocation/QR actions.
              </li>
              <li>Until then, those actions are blocked.</li>
            </ul>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.length === 0 ? (
          <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
            <p className="text-slate-500 text-sm">No portfolio items yet. Add your first portfolio item.</p>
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
                <Badge variant="default">Portfolio</Badge>
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog
        open={open}
        onDismiss={() => setOpen(false)}
        title={editing ? 'Edit portfolio item' : 'New portfolio item'}
        description={editing ? 'Update portfolio item details.' : 'Add a new learner portfolio item.'}
        className="max-w-2xl"
      >
        <div className="max-h-[85vh] overflow-y-auto space-y-6">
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
              <Input
                label="Artifact URL"
                value={form.artifact_url ?? ''}
                onChange={(e) => setForm({ ...form, artifact_url: e.target.value || null })}
                helperText="URL to the learner's artifact or evidence"
              />
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving} isLoading={saving}>
                {editing ? 'Save changes' : 'Add item'}
              </Button>
            </div>
          </form>
        </div>
      </Dialog>
    </PageLayout>
  )
}
