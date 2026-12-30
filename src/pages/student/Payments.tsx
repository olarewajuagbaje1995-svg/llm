import * as React from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  Receipt,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/components/auth/AuthProvider'
import { supabase } from '@/lib/supabase'
import { PageHeader, PageLayout } from '@/components/layouts'

type PaymentStatus = 'paid' | 'pending' | 'failed' | 'refunded'
type PaymentFilter = 'all' | PaymentStatus

interface PaymentRecord {
  id: string
  reference: string
  description: string
  programmeTitle: string
  amountMinor: number
  currency: string
  provider: string
  status: PaymentStatus
  paidAt: string | null
  createdAt: string
  receiptUrl: string | null
}

const FILTER_LABELS: Record<PaymentFilter, string> = {
  all: 'All transactions',
  paid: 'Paid',
  pending: 'Pending',
  failed: 'Failed',
  refunded: 'Refunded',
}

function normalizeStatus(raw: unknown): PaymentStatus {
  const value = String(raw ?? '').toLowerCase()
  if (value === 'paid' || value === 'succeeded' || value === 'completed') return 'paid'
  if (value === 'failed' || value === 'declined') return 'failed'
  if (value === 'refunded' || value === 'reversed') return 'refunded'
  return 'pending'
}

function formatCurrency(amountMinor: number, currency: string): string {
  const code = (currency || 'NGN').toUpperCase()
  const major = amountMinor / 100
  try {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 2,
    }).format(major)
  } catch {
    return `${code} ${major.toFixed(2)}`
  }
}

function formatDate(value: string | null): string {
  if (!value) return '—'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value.slice(0, 10)
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

function formatStatusLabel(status: PaymentStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

export function StudentPaymentsPage() {
  const { user } = useAuth()
  const profileId = user?.id ?? null

  const [payments, setPayments] = React.useState<PaymentRecord[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<PaymentFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [selectedReceipt, setSelectedReceipt] = React.useState<PaymentRecord | null>(null)
  const [copiedId, setCopiedId] = React.useState<string | null>(null)

  const loadPayments = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    if (!supabase) {
      setPayments([])
      setError('Supabase client is not configured in this environment.')
      setLoading(false)
      return
    }

    const query = supabase
      .from('payments')
      .select(
        'id, reference, description, programme_title, amount_minor, currency, provider, status, paid_at, created_at, receipt_url',
      )
      .order('created_at', { ascending: false })

    const { data, error: queryError } = profileId
      ? await query.eq('student_id', profileId)
      : await query

    if (queryError) {
      setPayments([])
      setError(
        queryError.code === 'PGRST205'
          ? 'Payment records are not available in this environment yet.'
          : queryError.message || 'Unable to load payment history right now.',
      )
      setLoading(false)
      return
    }

    const normalized: PaymentRecord[] = (data ?? []).map((row: Record<string, unknown>) => ({
      id: String(row.id ?? crypto.randomUUID()),
      reference: row.reference ? String(row.reference) : 'Pending ref',
      description: row.description ? String(row.description) : 'Programme tuition fee',
      programmeTitle: row.programme_title ? String(row.programme_title) : 'IDPPAG Academy',
      amountMinor: typeof row.amount_minor === 'number' ? row.amount_minor : 0,
      currency: row.currency ? String(row.currency) : 'NGN',
      provider: row.provider ? String(row.provider) : 'Registry',
      status: normalizeStatus(row.status),
      paidAt: row.paid_at ? String(row.paid_at) : null,
      createdAt: String(row.created_at ?? new Date().toISOString()),
      receiptUrl: row.receipt_url ? String(row.receipt_url) : null,
    }))

    setPayments(normalized)
    setLoading(false)
  }, [profileId])

  React.useEffect(() => {
    void loadPayments()
  }, [loadPayments])

  async function handleCopyReference(record: PaymentRecord) {
    if (!record.reference || record.reference === 'Pending ref') return
    try {
      await navigator.clipboard.writeText(record.reference)
      setCopiedId(record.id)
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === record.id ? null : prev))
      }, 2000)
    } catch {
      setSelectedReceipt(record)
    }
  }

  const paidRecords = payments.filter((p) => p.status === 'paid')
  const pendingCount = payments.filter((p) => p.status === 'pending').length
  const primaryCurrency = paidRecords[0]?.currency ?? payments[0]?.currency ?? 'NGN'
  const totalPaidMinor = paidRecords
    .filter((p) => p.currency.toUpperCase() === primaryCurrency.toUpperCase())
    .reduce((sum, p) => sum + p.amountMinor, 0)

  const filteredPayments = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return payments.filter((item) => {
      if (filter !== 'all' && item.status !== filter) return false
      if (!q) return true
      return (
        item.reference.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.programmeTitle.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q)
      )
    })
  }, [payments, filter, searchQuery])

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Bursary &amp; Receipts"
        title="Payments"
        description="Your tuition payment history, transaction references, and official receipts."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{formatCurrency(
                totalPaidMinor,
                primaryCurrency,
              )}</span>
              <span className="text-slate-600">settled</span>
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <Clock className="h-3.5 w-3.5 text-navy-900" />
              <span className="font-semibold tabular-nums">{pendingCount}</span>
              <span className="text-slate-600">pending</span>
            </span>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Toolbar */}
        <section aria-label="Filter payments" className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2 lg:border-b-0 lg:pb-0"
              role="tablist"
              aria-label="Payment status"
            >
              {(Object.keys(FILTER_LABELS) as PaymentFilter[]).map((key) => {
                const activeTab = filter === key
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab}
                    onClick={() => setFilter(key)}
                    className={`inline-flex h-9 rounded-none border-b-2 px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                      activeTab
                        ? 'border-gold-500 font-semibold text-navy-900'
                        : 'border-transparent text-slate-500 hover:text-navy-900'
                    }`}
                  >
                    {FILTER_LABELS[key]}
                  </button>
                )
              })}
            </div>

            <label className="relative block w-full min-w-0 sm:w-64">
              <span className="sr-only">Search payments</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reference or fee..."
                aria-label="Search payments"
                className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-gold-500 focus:bg-white focus:ring-2 focus:ring-gold-500/15"
              />
            </label>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white p-5 sm:p-6 mt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">Payments unavailable</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <Button type="button" onClick={() => void loadPayments()} variant="outline">
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry
                </Button>
                <Link
                  to="/student/support"
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900 bg-white px-3 text-xs font-medium text-navy-900 hover:bg-navy-900 hover:text-white transition-colors"
                >
                  Contact Bursary
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="h-56 animate-pulse rounded-lg border border-slate-200 bg-white p-6 sm:p-8" />
        )}

        {/* Empty State */}
        {!loading && !error && filteredPayments.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center sm:px-8 mt-6">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900">
              <CreditCard className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              {payments.length === 0 ? 'No payment records yet' : 'No matching transactions'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {payments.length === 0
                ? 'Tuition settlements, gateway references, and downloadable receipts will appear here once recorded.'
                : 'Clear your search query or switch back to All transactions.'}
            </p>
            {payments.length > 0 && (
              <div className="mt-5">
                <Button
                  type="button"
                  onClick={() => {
                    setFilter('all')
                    setSearchQuery('')
                  }}
                  variant="outline"
                >
                  Reset filters
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Ledger Table */}
        {!loading && !error && filteredPayments.length > 0 && (
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white mt-6">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    <th className="px-6 py-3.5">Description</th>
                    <th className="px-6 py-3.5">Reference</th>
                    <th className="px-6 py-3.5">Amount</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.map((record) => {
                    const isPaid = record.status === 'paid'
                    return (
                      <tr
                        key={record.id}
                        className="transition-colors hover:bg-slate-50"
                      >
                        <td className="px-6 py-4">
                          <p className="text-sm font-medium text-navy-900">
                            {record.description}
                          </p>
                          <p className="text-xs text-slate-500">{record.programmeTitle}</p>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-navy-900 whitespace-nowrap">
                          {record.reference}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold tabular-nums text-navy-900 whitespace-nowrap">
                          {formatCurrency(record.amountMinor, record.currency)}
                        </td>
                        <td className="px-6 py-4 text-xs whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-0.5 font-semibold uppercase tracking-wide ${
                              isPaid
                                ? 'bg-navy-900 text-white'
                                : record.status === 'failed'
                                  ? 'border border-red-200 bg-red-50 text-red-800'
                                  : 'border border-slate-200 bg-slate-50 text-slate-600'
                            }`}
                          >
                            {isPaid && (
                              <span
                                className="h-1.5 w-1.5 rounded-full bg-gold-500"
                                aria-hidden="true"
                              />
                            )}
                            {formatStatusLabel(record.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">
                          {formatDate(record.paidAt ?? record.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <Button
                            type="button"
                            onClick={() => setSelectedReceipt(record)}
                            className="bg-navy-900 text-white hover:bg-navy-800"
                          >
                            <Receipt className="h-3.5 w-3.5 text-gold-500" />
                            View receipt
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Receipt Modal */}
        {selectedReceipt && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="receipt-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-4"
          >
            <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-warm-600">
                    Official Bursary Receipt
                  </p>
                  <h2 id="receipt-modal-title" className="mt-1 text-xl font-semibold text-navy-900">
                    {selectedReceipt.description}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(null)}
                  aria-label="Close receipt modal"
                  className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-navy-900 hover:text-navy-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-md border border-slate-200 p-3">
                  <dt className="text-slate-500">Amount</dt>
                  <dd className="mt-0.5 text-sm font-semibold tabular-nums text-navy-900">
                    {formatCurrency(selectedReceipt.amountMinor, selectedReceipt.currency)}
                  </dd>
                </div>
                <div className="rounded-md border border-slate-200 p-3">
                  <dt className="text-slate-500">Status</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-navy-900">
                    {formatStatusLabel(selectedReceipt.status)}
                  </dd>
                </div>
                <div className="rounded-md border border-slate-200 p-3">
                  <dt className="text-slate-500">Channel</dt>
                  <dd className="mt-0.5 font-semibold text-navy-900">
                    {selectedReceipt.provider}
                  </dd>
                </div>
                <div className="rounded-md border border-slate-200 p-3">
                  <dt className="text-slate-500">Settlement date</dt>
                  <dd className="mt-0.5 font-semibold text-navy-900">
                    {formatDate(selectedReceipt.paidAt ?? selectedReceipt.createdAt)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                <div className="min-w-0">
                  <span className="text-slate-500">Reference: </span>
                  <span className="font-mono font-semibold text-navy-900">
                    {selectedReceipt.reference}
                  </span>
                </div>
                <Button
                  type="button"
                  onClick={() => void handleCopyReference(selectedReceipt)}
                  className="bg-slate-200 text-slate-900 hover:bg-slate-300"
                >
                  {copiedId === selectedReceipt.id ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-slate-500" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy ref
                    </>
                  )}
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                {selectedReceipt.receiptUrl && (
                  <Link
                    to={selectedReceipt.receiptUrl}
                    className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-navy-900 hover:bg-slate-50 hover:border-navy-900/40"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PDF
                  </Link>
                )}
                <Button
                  type="button"
                  onClick={() => setSelectedReceipt(null)}
                  className="bg-navy-900 text-white hover:bg-navy-800"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        )}
      </section>
    </PageLayout>
  )
}
