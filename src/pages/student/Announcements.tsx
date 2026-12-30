import * as React from 'react'
import { Calendar, CheckCircle2, RotateCcw, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { useAuth } from '@/components/auth/AuthProvider'
import { supabase } from '@/lib/supabase'
import { PageHeader, PageLayout } from '@/components/layouts'

interface AnnouncementItem {
  id: string
  title: string
  summary: string | null
  body: string | null
  publishedAt: string | null
  expiresAt: string | null
  priority: 'low' | 'normal' | 'high' | 'urgent'
  category: string | null
  isPinned: boolean
}

type AnnounceFilter = 'all' | 'pinned' | 'urgent'

const FILTER_LABELS: Record<AnnounceFilter, string> = {
  all: 'All announcements',
  pinned: 'Pinned',
  urgent: 'Urgent',
}

const PRIORITY_STYLES: Record<string, string> = {
  low: 'bg-slate-100 text-slate-600',
  normal: 'bg-slate-200 text-slate-700',
  high: 'bg-amber-100 text-amber-800',
  urgent: 'bg-red-100 text-red-800',
}

function formatDate(value: string | null): string {
  if (!value) return 'Not set'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

export function StudentAnnouncementsPage() {
  const { user } = useAuth()
  const profileId = user?.id ?? null

  const [announcements, setAnnouncements] = React.useState<AnnouncementItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<AnnounceFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')

  const loadAnnouncements = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    if (!supabase) {
      setAnnouncements([])
      setError('Supabase client is not configured in this environment.')
      setLoading(false)
      return
    }

    const query = supabase
      .from('announcements')
      .select(
        'id, title, summary, body, published_at, expires_at, priority, category, is_pinned',
      )
      .order('is_pinned', { ascending: false })
      .order('published_at', { ascending: false, nullsFirst: false })

    const { data, error: queryError } = profileId
      ? await query.eq('student_id', profileId)
      : await query

    if (queryError) {
      setAnnouncements([])
      setError(
        queryError.code === 'PGRST205'
          ? 'Announcements are not available in this environment yet.'
          : queryError.message || 'Unable to load announcements right now.',
      )
      setLoading(false)
      return
    }

    const normalized: AnnouncementItem[] = (data ?? []).map((row: Record<string, unknown>) => ({
      id: String(row.id ?? crypto.randomUUID()),
      title: String(row.title ?? 'Untitled announcement'),
      summary: row.summary ? String(row.summary) : null,
      body: row.body ? String(row.body) : null,
      publishedAt: row.published_at ? String(row.published_at) : null,
      expiresAt: row.expires_at ? String(row.expires_at) : null,
      priority: ['low', 'normal', 'high', 'urgent'].includes(String(row.priority ?? ''))
        ? (String(row.priority) as AnnouncementItem['priority'])
        : 'normal',
      category: row.category ? String(row.category) : null,
      isPinned: Boolean(row.is_pinned),
    }))

    setAnnouncements(normalized)
    setLoading(false)
  }, [profileId])

  React.useEffect(() => {
    void loadAnnouncements()
  }, [loadAnnouncements])


  const filteredAnnouncements = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return announcements.filter((a) => {
      if (filter === 'pinned' && !a.isPinned) return false
      if (filter === 'urgent' && a.priority !== 'urgent') return false
      if (!q) return true
      return (
        a.title.toLowerCase().includes(q) ||
        (a.summary ?? '').toLowerCase().includes(q) ||
        (a.body ?? '').toLowerCase().includes(q) ||
        (a.category ?? '').toLowerCase().includes(q)
      )
    })
  }, [announcements, filter, searchQuery])

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Announcements"
        title="Announcements"
        description="Important updates from your programme team — pinned items appear first."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <Calendar className="h-2 w-2" />
              <span className="font-semibold tabular-nums">{announcements.length}</span>
            </span>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Toolbar */}
        <section aria-label="Filter announcements" className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2 lg:border-b-0 lg:pb-0"
              role="tablist"
              aria-label="Announcement status"
            >
              {(Object.keys(FILTER_LABELS) as AnnounceFilter[]).map((key) => {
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
              <span className="sr-only">Search announcements</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search announcements..."
                aria-label="Search announcements"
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
                <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">Announcements unavailable</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button type="button" onClick={() => void loadAnnouncements()} variant="outline">
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                Retry
              </Button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-6">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-48 animate-pulse rounded-lg border border-slate-200 bg-white p-6"
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredAnnouncements.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center sm:px-8 mt-6">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              {announcements.length === 0 ? 'No announcements yet' : 'No matching announcements'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {announcements.length === 0
                ? 'Your programme team hasn’t published any announcements yet.'
                : 'Clear your search query or switch back to All announcements.'}
            </p>
            {announcements.length > 0 && (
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

        {/* List */}
        {!loading && !error && filteredAnnouncements.length > 0 && (
          <div className="space-y-3 mt-6">
            {filteredAnnouncements.map((ann) => (
              <article
                key={ann.id}
                className="flex gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:p-5 transition-colors hover:bg-slate-50"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900">
                  <Calendar className="h-4 w-4" />
                </div>

                <div className="flex min-w-0 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 text-sm font-semibold text-navy-900">{ann.title}</h3>
                    {ann.isPinned && (
                      <span className="shrink-0 rounded-md bg-navy-900 px-2 py-0.5 text-[10px] font-semibold text-white">
                        Pinned
                      </span>
                    )}
                  </div>

                  <div className="mt-1 flex flex-wrap items-baseline gap-2 text-xs">
                    <span className={`rounded-md px-2 py-0.5 ${PRIORITY_STYLES[ann.priority]}`}>
                      {ann.priority}
                    </span>
                    {ann.category && (
                      <span className="rounded-md border border-slate-200 px-2 py-0.5 bg-slate-50 text-slate-500">
                        {ann.category}
                      </span>
                    )}
                    {ann.publishedAt && (
                      <span className="text-slate-500">{formatDate(ann.publishedAt)}</span>
                    )}
                  </div>

                  {ann.summary && (
                    <p className="mt-2 line-clamp-2 text-sm text-slate-500">{ann.summary}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <MockIndicator message="Preview mode — announcement data is mock." />
      </section>
    </PageLayout>
  )
}
