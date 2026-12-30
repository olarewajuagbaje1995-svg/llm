import * as React from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Lock,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { useAuth } from '@/components/auth/AuthProvider'
import { supabase } from '@/lib/supabase'
import { PageHeader, PageLayout } from '@/components/layouts'

type BadgeFilter = 'all' | 'earned' | 'in_progress'

interface BadgeItem {
  id: string
  title: string
  description: string
  criteria: string
  category: string
  earned: boolean
  awardedAt: string | null
  credentialCode: string | null
  progressPct: number | null
}

const FILTER_LABELS: Record<BadgeFilter, string> = {
  all: 'All badges',
  earned: 'Earned',
  in_progress: 'In progress',
}

function formatDate(value: string | null): string {
  if (!value) return 'Pending award'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

export function StudentBadgesPage() {
  const { user } = useAuth()
  const profileId = user?.id ?? null

  const [badges, setBadges] = React.useState<BadgeItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<BadgeFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [selectedBadge, setSelectedBadge] = React.useState<BadgeItem | null>(null)
  const [copiedId, setCopiedId] = React.useState<string | null>(null)

  const loadBadges = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    if (!supabase) {
      setBadges([])
      setError('Supabase client is not configured in this environment.')
      setLoading(false)
      return
    }

    const query = supabase
      .from('student_badges')
      .select(
        'id, title, description, criteria, category, earned, awarded_at, credential_code, progress_pct',
      )
      .order('earned', { ascending: false })
      .order('awarded_at', { ascending: false, nullsFirst: false })

    const { data, error: queryError } = profileId
      ? await query.eq('student_id', profileId)
      : await query

    if (queryError) {
      setBadges([])
      setError(
        queryError.code === 'PGRST205'
          ? 'Badge records are not available in this environment yet.'
          : queryError.message || 'Unable to load badges right now.',
      )
      setLoading(false)
      return
    }

    const normalized: BadgeItem[] = (data ?? []).map((row: Record<string, unknown>) => {
      const earned = Boolean(row.earned || row.awarded_at)
      const rawProgress =
        typeof row.progress_pct === 'number'
          ? Math.max(0, Math.min(100, row.progress_pct))
          : null

      return {
        id: String(row.id ?? crypto.randomUUID()),
        title: String(row.title ?? 'Untitled badge'),
        description: String(row.description ?? ''),
        criteria: String(row.criteria ?? 'Complete required programme milestones.'),
        category: row.category ? String(row.category) : 'Competency',
        earned,
        awardedAt: row.awarded_at ? String(row.awarded_at) : null,
        credentialCode: row.credential_code ? String(row.credential_code) : null,
        progressPct: earned ? 100 : rawProgress,
      }
    })

    setBadges(normalized)
    setLoading(false)
  }, [profileId])

  React.useEffect(() => {
    void loadBadges()
  }, [loadBadges])

  async function handleCopyCredential(badge: BadgeItem) {
    if (!badge.credentialCode) return
    try {
      await navigator.clipboard.writeText(badge.credentialCode)
      setCopiedId(badge.id)
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === badge.id ? null : prev))
      }, 2000)
    } catch {
      setSelectedBadge(badge)
    }
  }

  const earnedCount = badges.filter((b) => b.earned).length
  const inProgressCount = badges.length - earnedCount

  const filteredBadges = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return badges.filter((b) => {
      if (filter === 'earned' && !b.earned) return false
      if (filter === 'in_progress' && b.earned) return false
      if (!q) return true
      return (
        b.title.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        (b.credentialCode ?? '').toLowerCase().includes(q)
      )
    })
  }, [badges, filter, searchQuery])

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Credentials &amp; Recognition"
        title="My Badges"
        description="Badges you have earned during your programme and upcoming competency milestones."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{earnedCount}</span>
              <span className="text-slate-600">earned</span>
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <Award className="h-3.5 w-3.5 text-navy-900" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{inProgressCount}</span>
              <span className="text-slate-600">in progress</span>
            </span>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Toolbar */}
        <section
          aria-label="Filter badges"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2 lg:border-b-0 lg:pb-0"
              role="tablist"
              aria-label="Badge status"
            >
              {(Object.keys(FILTER_LABELS) as BadgeFilter[]).map((key) => {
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
              <span className="sr-only">Search badges</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search badges..."
                aria-label="Search badges"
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
                  <h2 className="text-sm font-semibold text-navy-900">Badges unavailable</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button type="button" onClick={() => void loadBadges()} variant="outline">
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
                className="h-56 animate-pulse rounded-lg border border-slate-200 bg-white p-6"
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredBadges.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center sm:px-8 mt-6">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900">
              <Award className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              {badges.length === 0 ? 'No badges awarded yet' : 'No matching badges'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {badges.length === 0
                ? 'Competency badges are issued automatically as you complete modules, assessments, and capstone milestones.'
                : 'Clear your search query or switch back to All badges.'}
            </p>
            {badges.length > 0 && (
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

        {/* Grid */}
        {!loading && !error && filteredBadges.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBadges.map((badge) => (
              <article
                key={badge.id}
                className={`flex h-full flex-col justify-between rounded-lg border bg-white p-6 transition-colors ${
                  badge.earned
                    ? 'border-slate-200 border-t-2 border-t-gold-500'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border ${
                        badge.earned
                          ? 'border-gold-500/40 bg-navy-900 text-gold-500'
                          : 'border-slate-200 bg-slate-50 text-slate-500'
                      }`}
                    >
                      {badge.earned ? (
                        <ShieldCheck className="h-5 w-5" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </div>

                    <span
                      className={`rounded-sm px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                        badge.earned ? 'bg-navy-900 text-white' : 'border border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      {badge.earned ? 'Earned' : 'In progress'}
                    </span>
                  </div>

                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-warm-600">
                    {badge.category}
                  </p>
                  <h2 className="mt-1 text-base font-semibold text-navy-900">{badge.title}</h2>
                  {badge.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">
                      {badge.description}
                    </p>
                  )}

                  {!badge.earned && badge.progressPct !== null && (
                    <div className="mt-4">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="text-slate-500">Milestone progress</span>
                        <span className="font-semibold tabular-nums text-navy-900">
                          {badge.progressPct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full bg-gold-500"
                          style={{ width: `${badge.progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <dl className="mt-5 border-t border-slate-100 pt-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-slate-500">
                        {badge.earned ? 'Awarded' : 'Requirement'}
                      </dt>
                      <dd className="font-medium text-navy-900">
                        {badge.earned ? formatDate(badge.awardedAt) : 'Milestone pending'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <Button
                    type="button"
                    onClick={() => setSelectedBadge(badge)}
                    className={`flex-1 ${
                      badge.earned ? 'bg-navy-900 text-white hover:bg-navy-800' : 'bg-slate-200 text-slate-900 hover:bg-slate-300'
                    }`}
                  >
                    View details
                  </Button>
                  {badge.earned && badge.credentialCode && (
                    <Button
                      type="button"
                      onClick={() => void handleCopyCredential(badge)}
                      className="bg-slate-200 text-slate-900 hover:bg-slate-300"
                    >
                      {copiedId === badge.id ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-slate-500" />
                          Copied
                        </>
                      ) : (
                        'Copy ID'
                      )}
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <MockIndicator message="Preview mode — badge data is mock." />
      </section>

      {/* Credential Detail Modal */}
      {selectedBadge && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="badge-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-4"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-warm-600">
                  {selectedBadge.category}
                </p>
                <h2
                  id="badge-detail-title"
                  className="mt-1 text-xl font-semibold text-navy-900"
                >
                  {selectedBadge.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBadge(null)}
                aria-label="Close badge details"
                className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-navy-900 hover:text-navy-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              {selectedBadge.description && (
                <p className="text-slate-500">{selectedBadge.description}</p>
              )}

              <div className="rounded-md border border-slate-200 bg-slate-50 p-4 text-xs">
                <p className="font-semibold uppercase tracking-wide text-navy-900">
                  Award criteria
                </p>
                <p className="mt-1.5 leading-relaxed text-navy-900">
                  {selectedBadge.criteria}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-md border border-slate-200 p-3">
                  <dt className="text-slate-500">Status</dt>
                  <dd className="mt-0.5 font-semibold text-navy-900">
                    {selectedBadge.earned ? 'Earned' : 'In progress'}
                  </dd>
                </div>
                <div className="rounded-md border border-slate-200 p-3">
                  <dt className="text-slate-500">Awarded date</dt>
                  <dd className="mt-0.5 font-semibold text-navy-900">
                    {formatDate(selectedBadge.awardedAt)}
                  </dd>
                </div>
              </dl>

              {selectedBadge.credentialCode && (
                <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                  <div className="min-w-0">
                    <span className="text-slate-500">Credential ID: </span>
                    <span className="font-mono font-semibold text-navy-900">
                      {selectedBadge.credentialCode}
                    </span>
                  </div>
                  <Button
                    type="button"
                    onClick={() => void handleCopyCredential(selectedBadge)}
                    className="bg-slate-200 text-slate-900 hover:bg-slate-300"
                  >
                    {copiedId === selectedBadge.id ? 'Copied' : 'Copy ID'}
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <Link to="/verify-certificate" className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-navy-900 hover:bg-slate-50 hover:border-navy-900/40">
                Verify credential
              </Link>
              <Button
                type="button"
                onClick={() => setSelectedBadge(null)}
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
