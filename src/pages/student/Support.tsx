import * as React from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, Headphones, LifeBuoy, Mail, Phone, RotateCcw, Search, Send, Ticket, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { useAuth } from '@/components/auth/AuthProvider'
import { supabase } from '@/lib/supabase'
import { PageHeader, PageLayout } from '@/components/layouts'

type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed'
type TicketFilter = 'all' | 'active' | 'resolved'
type TicketCategory =
  | 'academics'
  | 'assessments'
  | 'technical'
  | 'bursary'
  | 'credentials'

interface SupportTicket {
  id: string
  subject: string
  category: TicketCategory
  message: string
  status: TicketStatus
  response: string | null
  createdAt: string
  updatedAt: string | null
}

const FILTER_LABELS: Record<TicketFilter, string> = {
  all: 'All tickets',
  active: 'Open & in progress',
  resolved: 'Resolved',
}

const CATEGORY_LABELS: Record<TicketCategory, string> = {
  academics: 'Academics & Syllabus',
  assessments: 'Assessments & Grading',
  technical: 'Portal & Technical',
  bursary: 'Payments & Bursary',
  credentials: 'Certificates & Badges',
}

function normalizeStatus(raw: unknown): TicketStatus {
  const value = String(raw ?? '').toLowerCase()
  if (value === 'resolved') return 'resolved'
  if (value === 'closed') return 'closed'
  if (value === 'in_progress' || value === 'pending') return 'in_progress'
  return 'open'
}

function normalizeCategory(raw: unknown): TicketCategory {
  const value = String(raw ?? '').toLowerCase()
  if (value in CATEGORY_LABELS) return value as TicketCategory
  return 'academics'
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

function formatStatusLabel(status: TicketStatus): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase())
}

export function StudentSupportPage() {
  const { user } = useAuth()
  const profileId = user?.id ?? null

  const [tickets, setTickets] = React.useState<SupportTicket[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<TicketFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')

  const [subject, setSubject] = React.useState('')
  const [category, setCategory] = React.useState<TicketCategory>('academics')
  const [message, setMessage] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)
  const [selectedTicket, setSelectedTicket] = React.useState<SupportTicket | null>(null)

  const loadTickets = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    if (!supabase) {
      setTickets([])
      setError('Supabase client is not configured in this environment.')
      setLoading(false)
      return
    }

    const query = supabase
      .from('support_tickets')
      .select('id, subject, category, message, status, response, created_at, updated_at')
      .order('created_at', { ascending: false })

    const { data, error: queryError } = profileId
      ? await query.eq('student_id', profileId)
      : await query

    if (queryError) {
      setTickets([])
      setError(
        queryError.code === 'PGRST205'
          ? 'Support ticket records are not available in this environment yet.'
          : queryError.message || 'Unable to load support tickets right now.',
      )
      setLoading(false)
      return
    }

    const normalized: SupportTicket[] = (data ?? []).map((row: Record<string, unknown>) => ({
      id: String(row.id ?? crypto.randomUUID()),
      subject: String(row.subject ?? 'Support inquiry'),
      category: normalizeCategory(row.category),
      message: String(row.message ?? ''),
      status: normalizeStatus(row.status),
      response: row.response ? String(row.response) : null,
      createdAt: String(row.created_at ?? new Date().toISOString()),
      updatedAt: row.updated_at ? String(row.updated_at) : null,
    }))

    setTickets(normalized)
    setLoading(false)
  }, [profileId])

  React.useEffect(() => {
    void loadTickets()
  }, [loadTickets])

  async function handleSubmitTicket(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)

    const trimmedSubject = subject.trim()
    const trimmedMessage = message.trim()

    if (!trimmedSubject || !trimmedMessage) {
      setError('Provide both a subject and a description of your inquiry.')
      return
    }

    if (!supabase || !profileId) {
      setError('Sign in with a verified student account to submit a support ticket.')
      return
    }

    const sb = supabase
    setSubmitting(true)
    const { data, error: insertError } = await sb
      .from('support_tickets')
      .insert({
        student_id: profileId,
        subject: trimmedSubject,
        category,
        message: trimmedMessage,
        status: 'open',
      } as never)
      .select('id, subject, category, message, status, response, created_at, updated_at')
      .single()

    setSubmitting(false)

    if (insertError) {
      setError(
        insertError.code === 'PGRST205'
          ? 'Support tickets cannot be persisted until the support_tickets table is provisioned.'
          : insertError.message || 'Unable to submit support ticket.',
      )
      return
    }

    if (data) {
      const row = data as Record<string, unknown>
      const created: SupportTicket = {
        id: String(row.id ?? crypto.randomUUID()),
        subject: String(row.subject ?? trimmedSubject),
        category: normalizeCategory(row.category ?? category),
        message: String(row.message ?? trimmedMessage),
        status: normalizeStatus(row.status ?? 'open'),
        response: row.response ? String(row.response) : null,
        createdAt: String(row.created_at ?? new Date().toISOString()),
        updatedAt: row.updated_at ? String(row.updated_at) : null,
      }
      setTickets((prev) => [created, ...prev])
    }

    setSubject('')
    setMessage('')
    setCategory('academics')
    setNotice('Support ticket logged. Academic support will respond within one working day.')
  }

  const activeCount = tickets.filter(
    (t) => t.status === 'open' || t.status === 'in_progress',
  ).length
  const resolvedCount = tickets.filter(
    (t) => t.status === 'resolved' || t.status === 'closed',
  ).length

  const filteredTickets = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return tickets.filter((ticket) => {
      const isResolved = ticket.status === 'resolved' || ticket.status === 'closed'
      if (filter === 'active' && isResolved) return false
      if (filter === 'resolved' && !isResolved) return false
      if (!q) return true
      return (
        ticket.subject.toLowerCase().includes(q) ||
        ticket.message.toLowerCase().includes(q) ||
        CATEGORY_LABELS[ticket.category].toLowerCase().includes(q)
      )
    })
  }, [tickets, filter, searchQuery])

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Student Services"
        title="Support Centre"
        description="Get help with coursework, assessments, payments, certificates, and portal access."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <Ticket className="h-2 w-2" />
              <span className="font-semibold tabular-nums">{activeCount}</span>
              <span className="text-slate-600">open</span>
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-navy-900" />
              <span className="font-semibold tabular-nums">{resolvedCount}</span>
              <span className="text-slate-600">resolved</span>
            </span>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Notice */}
        {notice && (
          <div className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white p-5 sm:p-6 mt-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
              <div>
                <h2 className="text-sm font-semibold text-navy-900">Ticket logged</h2>
                <p className="mt-0.5 text-sm text-slate-500">{notice}</p>
              </div>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="ml-auto text-xs font-medium text-slate-500 hover:text-navy-900"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white p-5 sm:p-6 mt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Ticket className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">Action required</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button type="button" onClick={() => void loadTickets()} variant="outline">
                <RotateCcw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-3 mt-6">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="h-28 animate-pulse rounded-lg border border-slate-200 bg-white px-8 py-6"
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredTickets.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center sm:px-8 mt-6">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900">
              <LifeBuoy className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              {tickets.length === 0 ? 'No support tickets yet' : 'No matching tickets'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {tickets.length === 0
                ? 'Use the form below whenever you need assistance with coursework, grading, or credentials.'
                : 'Clear your search query or switch back to All tickets.'}
            </p>
            {tickets.length > 0 && (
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

        {/* Ticket Form */}
        {!loading && !error && (
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 mt-6">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-3">
              <Ticket className="h-4 w-4 text-warm-600" />
              <h2 className="text-base font-semibold text-navy-900">Submit a support ticket</h2>
            </div>

            <form onSubmit={(e) => void handleSubmitTicket(e)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-medium text-navy-900">
                  Subject
                  <Input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Assessment attempt limit inquiry"
                    className="mt-1.5 h-11 w-full border-slate-200 bg-white text-sm text-navy-900 placeholder:text-slate-400 outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15"
                  />
                </label>

                <label className="block text-xs font-medium text-navy-900">
                  Category
                  <Select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TicketCategory)}
                    className="mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-navy-900 outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15"
                  >
                    {(Object.keys(CATEGORY_LABELS) as TicketCategory[]).map((key) => (
                      <option key={key} value={key}>
                        {CATEGORY_LABELS[key]}
                      </option>
                    ))}
                  </Select>
                </label>
              </div>

              <label className="block text-xs font-medium text-navy-900">
                Message
                <Textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Include relevant module titles, attempt references, or screenshots links..."
                  className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15"
                />
              </label>

              <div className="flex items-center justify-end border-t border-slate-100 pt-4">
                <Button
                  type="submit"
                  disabled={submitting || !subject.trim() || !message.trim()}
                  className="bg-navy-900 text-white hover:bg-navy-800"
                >
                  <Send className="h-3.5 w-3.5 text-gold-500 mr-1" />
                  {submitting ? 'Submitting…' : 'Submit ticket'}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Filter Toolbar */}
        {!loading && !error && (
          <section aria-label="Filter support tickets" className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 mt-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2 lg:border-b-0 lg:pb-0"
                role="tablist"
                aria-label="Ticket status"
              >
                {(Object.keys(FILTER_LABELS) as TicketFilter[]).map((key) => {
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
                <span className="sr-only">Search tickets</span>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tickets..."
                  aria-label="Search support tickets"
                  className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-gold-500 focus:bg-white focus:ring-2 focus:ring-gold-500/15"
                />
              </label>
            </div>
          </section>
        )}

        {/* Empty State */}
        {!loading && !error && filteredTickets.length > 0 && (
          <div className="space-y-3 mt-6">
            {filteredTickets.map((ticket) => {
              const isResolved = ticket.status === 'resolved' || ticket.status === 'closed'
              return (
                <article
                  key={ticket.id}
                  className={`rounded-lg border bg-white px-6 py-5 sm:px-8 ${
                    !isResolved
                      ? 'border-slate-200 border-l-4 border-l-gold-500'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                            isResolved
                              ? 'bg-navy-900 text-white'
                              : 'border border-slate-200 bg-slate-50 text-slate-600'
                          }`}
                        >
                          {isResolved ? (
                            <CheckCircle2 className="h-3 w-3 text-gold-500" />
                          ) : (
                            <Clock className="h-3 w-3 text-warm-600" />
                          )}
                          {formatStatusLabel(ticket.status)}
                        </span>
                        <span className="font-medium text-warm-600">
                          {CATEGORY_LABELS[ticket.category]}
                        </span>
                        <span className="text-slate-500">· {formatDate(ticket.createdAt)}</span>
                      </div>

                      <h3 className="text-base font-semibold text-navy-900">{ticket.subject}</h3>
                      <p className="line-clamp-2 text-sm text-slate-500">{ticket.message}</p>
                    </div>

                    <Button
                      type="button"
                      onClick={() => setSelectedTicket(ticket)}
                      className="bg-slate-200 text-slate-900 hover:bg-slate-300 shrink-0"
                    >
                      Inspect thread
                    </Button>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {/* Self-Service Desk */}
        {!loading && !error && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 mt-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-warm-600 mb-3">
              <Headphones className="h-4 w-4" />
              <span>Self-Service Desk</span>
            </div>
            <p className="mt-2 text-sm text-slate-500 mb-5">
              Check these portal sections first for common academic and account questions:
            </p>
            <div className="space-y-2 text-sm font-medium">
              <Link
                to="/student/payments"
                className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-navy-900 hover:border-navy-900/40"
              >
                <span>Payment receipts &amp; references</span>
                <span className="text-warm-600">→</span>
              </Link>
              <Link
                to="/student/grades"
                className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-navy-900 hover:border-navy-900/40"
              >
                <span>Assessment reassessment requests</span>
                <span className="text-warm-600">→</span>
              </Link>
              <Link
                to="/verify-certificate"
                className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-navy-900 hover:border-navy-900/40"
              >
                <span>Public certificate verification</span>
                <span className="text-warm-600">→</span>
              </Link>
            </div>
          </section>
        )}

        {/* Contact shortcuts */}
        {!loading && !error && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 mt-6">
            <h2 className="mb-3 text-sm font-semibold text-navy-900 uppercase tracking-[0.12em] text-warm-600">
              Get in touch
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <a
                href="mailto:support@idppag.academy"
                className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-navy-900 hover:bg-slate-50 hover:border-navy-900/40 transition-colors"
              >
                <Mail className="h-4 w-4" /> support@idppag.academy
              </a>
              <a
                href="tel:+2348000000000"
                className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-navy-900 hover:bg-slate-50 hover:border-navy-900/40 transition-colors"
              >
                <Phone className="h-4 w-4" /> Call support
              </a>
              <Link
                to="/help-centre"
                className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-navy-900 hover:bg-slate-50 hover:border-navy-900/40 transition-colors"
              >
                <Clock className="h-4 w-4" /> Help centre
              </Link>
            </div>
          </section>
        )}

        <MockIndicator message="Preview mode — support data is mock." />
      </section>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ticket-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-4"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-warm-600">
                  {CATEGORY_LABELS[selectedTicket.category]}
                </p>
                <h2 id="ticket-detail-title" className="mt-1 text-lg font-semibold text-navy-900">
                  {selectedTicket.subject}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                aria-label="Close ticket details"
                className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-navy-900 hover:text-navy-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="font-semibold text-navy-900">{formatStatusLabel(selectedTicket.status)}</span>
                <span>Opened {formatDate(selectedTicket.createdAt)}</span>
              </div>

              <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-navy-900">
                {selectedTicket.message}
              </div>

              <div className="rounded-md border border-slate-200 bg-white p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-warm-600">
                  Support Desk Reply
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {selectedTicket.response ??
                    'No response recorded yet. Your ticket is queued for review.'}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end border-t border-slate-100 pt-4">
              <Button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="bg-navy-900 text-white hover:bg-navy-800"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  )
}

