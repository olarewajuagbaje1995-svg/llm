import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Plus, Trash2, Save } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'

type ReconciliationStatus = 'matched' | 'unmatched' | 'flagged'

const STATUS_LABELS: Record<ReconciliationStatus, string> = {
  matched: 'Matched',
  unmatched: 'Unmatched',
  flagged: 'Flagged',
}

const STATUS_VARIANTS: Record<ReconciliationStatus, 'default' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'outline'> = {
  matched: 'success',
  unmatched: 'warning',
  flagged: 'error',
}

interface ReconciliationItem {
  id: string
  reference: string
  student_id: string
  amount: number
  currency: string
  status: ReconciliationStatus
  matched_at: string | null
  created_at: string
}

const MOCK_RECONCILIATION: ReconciliationItem[] = [
  {
    id: 'rec-1',
    reference: 'FLW-2025-001',
    student_id: 'IDP-2024-00123',
    amount: 150000,
    currency: 'NGN',
    status: 'matched',
    matched_at: '2025-01-06T08:35:00Z',
    created_at: '2025-01-06T08:30:00Z',
  },
  {
    id: 'rec-2',
    reference: 'FLW-2025-002',
    student_id: 'IDP-2024-00124',
    amount: 175000,
    currency: 'NGN',
    status: 'unmatched',
    matched_at: null,
    created_at: '2025-01-07T10:15:00Z',
  },
  {
    id: 'rec-3',
    reference: 'FLW-2025-003',
    student_id: 'IDP-2024-00125',
    amount: 160000,
    currency: 'NGN',
    status: 'flagged',
    matched_at: null,
    created_at: '2025-01-08T14:20:00Z',
  },
]

export function AdminReconciliationPage() {
  const [items, setItems] = React.useState<ReconciliationItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<ReconciliationItem | null>(null)
  const [form, setForm] = React.useState<Partial<ReconciliationItem>>({})
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    loadItems()
  }, [])

  async function loadItems() {
    setLoading(true)
    setError(null)
    try {
      setItems(MOCK_RECONCILIATION)
    } catch {
      setError('Failed to load reconciliation records.')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm({ reference: '', student_id: '', amount: undefined, currency: 'NGN', status: 'unmatched' })
    setFormErrors({})
    setOpen(true)
  }

  function openEdit(item: ReconciliationItem) {
    setEditing(item)
    setForm({ ...item })
    setFormErrors({})
    setOpen(true)
  }

  async function saveItem() {
    const errors: Record<string, string> = {}
    if (!form.reference?.trim()) errors.reference = 'Reference is required'
    if (!form.student_id?.trim()) errors.student_id = 'Student ID is required'
    if (form.amount == null || form.amount <= 0) errors.amount = 'Amount must be positive'
    setFormErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    try {
      if (editing) {
        setItems((prev) =>
          prev.map((i) => (i.id === editing.id ? { ...editing, ...form } : i)),
        )
      } else {
        const newItem: ReconciliationItem = {
          ...(form as Omit<ReconciliationItem, 'id'>),
          id: 'rec-' + Date.now(),
          matched_at: null,
          created_at: new Date().toISOString(),
        }
        setItems((prev) => [newItem, ...prev])
      }
      setOpen(false)
      await loadItems()
    } catch {
      setError('Failed to save reconciliation record.')
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(item: ReconciliationItem, nextStatus: ReconciliationStatus) {
    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, status: nextStatus, matched_at: nextStatus === 'matched' ? new Date().toISOString() : null } : i,
      ),
    )
  }

  async function removeItem(item: ReconciliationItem) {
    if (!window.confirm(`Remove reconciliation record "${item.reference}"?`)) return
    setItems((prev) => prev.filter((i) => i.id !== item.id))
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Reconciliation" title="Loading reconciliation records…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading reconciliation records…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Reconciliation"
        title="Reconciliation"
        description="Reconcile payments against financial records."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} disabled={saving}>
            New record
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
              <th className="h-11 px-4 text-right font-medium text-slate-600">Amount</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Status</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Matched at</th>
              <th className="h-11 px-4 text-right font-medium text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500 text-sm">
                  No reconciliation records yet. Add your first record.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50">
                  <td className="p-4 text-sm text-navy-900">{item.reference}</td>
                  <td className="p-4 text-sm text-slate-600">{item.student_id}</td>
                  <td className="p-4 text-sm text-right font-medium text-navy-900">
                    ₦{item.amount.toLocaleString()}
                  </td>
                  <td className="p-4">
                    <Badge variant={STATUS_VARIANTS[item.status]}>
                      {STATUS_LABELS[item.status]}
                    </Badge>
                  </td>
                  <td className="p-4 text-sm text-slate-500">
                    {item.matched_at ? new Date(item.matched_at).toLocaleDateString() : '—'}
                  </td>
                  <td className="p-4 text-right flex gap-2 justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.reference}`}
                    >
                      <Save className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        updateStatus(
                          item,
                          item.status === 'matched' ? 'unmatched' : 'matched',
                        )}
                      aria-label={`Mark ${item.reference} as ${item.status === 'matched' ? 'unmatched' : 'matched'}`}>
                      {item.status === 'matched' ? 'Unmatch' : 'Match'}
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => removeItem(item)} aria-label={`Remove ${item.reference}`}>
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
        title={editing ? 'Edit reconciliation record' : 'New reconciliation record'}
        description={editing ? 'Update reconciliation details.' : 'Record a new payment reconciliation entry.'}
      >
        <form onSubmit={(e) => { e.preventDefault(); saveItem() }}>
          <div className="space-y-4">
            <Input
              label="Reference"
              required
              value={form.reference ?? ''}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
              error={formErrors.reference}
              helperText="Payment reference (e.g. FLW-2025-001)"
            />
            <Input
              label="Student ID"
              required
              value={form.student_id ?? ''}
              onChange={(e) => setForm({ ...form, student_id: e.target.value })}
              error={formErrors.student_id}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Amount (NGN)"
                type="number"
                required
                value={form.amount != null ? String(form.amount) : ''}
                onChange={(e) => setForm({ ...form, amount: e.target.value === '' ? undefined : Number(e.target.value) })}
                error={formErrors.amount}
              />
              <select
                value={form.currency ?? 'NGN'}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-warm-500 focus:border-transparent outline-none"
              >
                <option value="NGN">NGN</option>
                <option value="USD">USD</option>
              </select>
            </div>
            <select
              value={form.status ?? 'unmatched'}
              onChange={(e) => setForm({ ...form, status: e.target.value as ReconciliationStatus })}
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
              {editing ? 'Save changes' : 'Create record'}
            </Button>
          </div>
        </form>
      </Dialog>
    </PageLayout>
  )
}
