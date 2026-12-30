import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Plus, Trash2, Save } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'

type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded'

const STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Pending',
  completed: 'Completed',
  failed: 'Failed',
  refunded: 'Refunded',
}

const STATUS_VARIANTS: Record<PaymentStatus, 'default' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'outline'> = {
  pending: 'warning',
  completed: 'success',
  failed: 'error',
  refunded: 'error',
}

interface Payment {
  id: string
  reference: string
  student_id: string
  programme_id: string
  amount: number
  currency: string
  status: PaymentStatus
  paid_at: string | null
  created_at: string
}

const MOCK_PAYMENTS: Payment[] = [
  {
    id: 'pay-1',
    reference: 'FLW-2025-001',
    student_id: 'IDP-2024-00123',
    programme_id: 'prog-1',
    amount: 150000,
    currency: 'NGN',
    status: 'completed',
    paid_at: '2025-01-06T08:30:00Z',
    created_at: '2025-01-06T08:30:00Z',
  },
  {
    id: 'pay-2',
    reference: 'FLW-2025-002',
    student_id: 'IDP-2024-00124',
    programme_id: 'prog-2',
    amount: 175000,
    currency: 'NGN',
    status: 'pending',
    paid_at: null,
    created_at: '2025-01-07T10:15:00Z',
  },
]

export function AdminPaymentsPage() {
  const [payments, setPayments] = React.useState<Payment[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Payment | null>(null)
  const [form, setForm] = React.useState<Partial<Payment>>({})
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    loadPayments()
  }, [])

  async function loadPayments() {
    setLoading(true)
    setError(null)
    try {
      setPayments(MOCK_PAYMENTS)
    } catch {
      setError('Failed to load payments.')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm({ reference: '', student_id: '', programme_id: '', amount: undefined, currency: 'NGN', status: 'pending' })
    setFormErrors({})
    setOpen(true)
  }

  function openEdit(payment: Payment) {
    setEditing(payment)
    setForm({ ...payment })
    setFormErrors({})
    setOpen(true)
  }

  async function savePayment() {
    const errors: Record<string, string> = {}
    if (!form.reference?.trim()) errors.reference = 'Reference is required'
    if (!form.student_id?.trim()) errors.student_id = 'Student ID is required'
    if (form.amount == null || form.amount <= 0) errors.amount = 'Amount must be positive'
    setFormErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    try {
      if (editing) {
        setPayments((prev) =>
          prev.map((p) => (p.id === editing.id ? { ...editing, ...form } : p)),
        )
      } else {
        const newPayment: Payment = {
          ...(form as Omit<Payment, 'id'>),
          id: 'pay-' + Date.now(),
          created_at: new Date().toISOString(),
        }
        setPayments((prev) => [newPayment, ...prev])
      }
      setOpen(false)
      await loadPayments()
    } catch {
      setError('Failed to save payment.')
    } finally {
      setSaving(false)
    }
  }

  async function removePayment(payment: Payment) {
    if (!window.confirm(`Remove payment "${payment.reference}"?`)) return
    setPayments((prev) => prev.filter((p) => p.id !== payment.id))
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Payments" title="Loading payments…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading payments…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Payments"
        title="Payments"
        description="View payment transactions and receipts."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} disabled={saving}>
            New payment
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
              <th className="h-11 px-4 text-right font-medium text-slate-600">Amount</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Status</th>
              <th className="h-11 px-4 text-left font-medium text-slate-600">Paid at</th>
              <th className="h-11 px-4 text-right font-medium text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-500 text-sm">
                  No payments yet. Record your first payment.
                </td>
              </tr>
            ) : (
              payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-slate-50/50">
                  <td className="p-4 text-sm text-navy-900">{payment.reference}</td>
                  <td className="p-4 text-sm text-slate-600">{payment.student_id}</td>
                  <td className="p-4 text-sm text-slate-600">{payment.programme_id}</td>
                  <td className="p-4 text-sm text-right font-medium text-navy-900">
                    ₦{payment.amount.toLocaleString()}
                  </td>
                  <td className="p-4">
                    <Badge variant={STATUS_VARIANTS[payment.status]}>
                      {STATUS_LABELS[payment.status]}
                    </Badge>
                  </td>
                  <td className="p-4 text-sm text-slate-500">
                    {payment.paid_at ? new Date(payment.paid_at).toLocaleDateString() : '—'}
                  </td>
                  <td className="p-4 text-right flex gap-2 justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(payment)}
                      aria-label={`Edit ${payment.reference}`}
                    >
                      <Save className="h-4 w-4" />
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => removePayment(payment)} aria-label={`Remove ${payment.reference}`}>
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
        title={editing ? 'Edit payment' : 'New payment'}
        description={editing ? 'Update payment details.' : 'Record a new payment transaction.'}
      >
        <form onSubmit={(e) => { e.preventDefault(); savePayment() }}>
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
            <Input
              label="Programme ID"
              required
              value={form.programme_id ?? ''}
              onChange={(e) => setForm({ ...form, programme_id: e.target.value })}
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
            <div className="grid gap-4 sm:grid-cols-2">
              <select
                value={form.status ?? 'pending'}
                onChange={(e) => setForm({ ...form, status: e.target.value as PaymentStatus })}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-warm-500 focus:border-transparent outline-none"
              >
                {Object.entries(STATUS_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
              <Input
                label="Paid at"
                type="datetime-local"
                value={form.paid_at ?? ''}
                onChange={(e) => setForm({ ...form, paid_at: e.target.value || null })}
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} isLoading={saving}>
              {editing ? 'Save changes' : 'Record payment'}
            </Button>
          </div>
        </form>
      </Dialog>
    </PageLayout>
  )
}
