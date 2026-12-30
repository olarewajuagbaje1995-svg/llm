import * as React from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Download, ExternalLink, Lock, RotateCcw, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { useAuth } from '@/components/auth/AuthProvider'
import { supabase } from '@/lib/supabase'
import { PageHeader, PageLayout } from '@/components/layouts'

interface CertificateItem {
  id: string
  courseId: string | null
  courseTitle: string | null
  programmeName: string | null
  completionDate: string | null
  grade: string | null
  certificateUrl: string | null
  credentialCode: string | null
  isVerified: boolean
}

type CertFilter = 'all' | 'verified' | 'pending'

const FILTER_LABELS: Record<CertFilter, string> = {
  all: 'All certificates',
  verified: 'Verified',
  pending: 'Pending',
}

function formatDate(value: string | null): string {
  if (!value) return 'Pending'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

export function StudentCertificatesPage() {
  const { user } = useAuth()
  const profileId = user?.id ?? null

  const [certificates, setCertificates] = React.useState<CertificateItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<CertFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')
  const [selectedCert, setSelectedCert] = React.useState<CertificateItem | null>(null)
  const [copiedId, setCopiedId] = React.useState<string | null>(null)

  const loadCertificates = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    if (!supabase) {
      setCertificates([])
      setError('Supabase client is not configured in this environment.')
      setLoading(false)
      return
    }

    const query = supabase
      .from('student_certificates')
      .select(
        'id, course_id, course_title, programme_name, completion_date, grade, certificate_url, credential_code, is_verified',
      )
      .order('is_verified', { ascending: false })
      .order('completion_date', { ascending: false, nullsFirst: false })

    const { data, error: queryError } = profileId
      ? await query.eq('student_id', profileId)
      : await query

    if (queryError) {
      setCertificates([])
      setError(
        queryError.code === 'PGRST205'
          ? 'Certificate records are not available in this environment yet.'
          : queryError.message || 'Unable to load certificates right now.',
      )
      setLoading(false)
      return
    }

    const normalized: CertificateItem[] = (data ?? []).map((row: Record<string, unknown>) => ({
      id: String(row.id ?? crypto.randomUUID()),
      courseId: row.course_id ? String(row.course_id) : null,
      courseTitle: row.course_title ? String(row.course_title) : 'Untitled course',
      programmeName: row.programme_name ? String(row.programme_name) : null,
      completionDate: row.completion_date ? String(row.completion_date) : null,
      grade: row.grade ? String(row.grade) : null,
      certificateUrl: row.certificate_url ? String(row.certificate_url) : null,
      credentialCode: row.credential_code ? String(row.credential_code) : null,
      isVerified: Boolean(row.is_verified),
    }))

    setCertificates(normalized)
    setLoading(false)
  }, [profileId])

  React.useEffect(() => {
    void loadCertificates()
  }, [loadCertificates])

  async function handleCopyCredential(cert: CertificateItem) {
    if (!cert.credentialCode) return
    try {
      await navigator.clipboard.writeText(cert.credentialCode)
      setCopiedId(cert.id)
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === cert.id ? null : prev))
      }, 2000)
    } catch {
      setSelectedCert(cert)
    }
  }

  const verifiedCount = certificates.filter((c) => c.isVerified).length
  const pendingCount = certificates.length - verifiedCount

  const filteredCerts = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return certificates.filter((c) => {
      if (filter === 'verified' && !c.isVerified) return false
      if (filter === 'pending' && c.isVerified) return false
      if (!q) return true
      return (
        (c.courseTitle ?? '').toLowerCase().includes(q) ||
        (c.programmeName ?? '').toLowerCase().includes(q) ||
        (c.credentialCode ?? '').toLowerCase().includes(q) ||
        (c.grade ?? '').toLowerCase().includes(q)
      )
    })
  }, [certificates, filter, searchQuery])

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Certificates"
        title="My Certificates"
        description="Certificates you have earned on completed programmes and courses."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{verifiedCount}</span>
              <span className="text-slate-600">verified</span>
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-navy-900" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{pendingCount}</span>
              <span className="text-slate-600">pending</span>
            </span>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Toolbar */}
        <section
          aria-label="Filter certificates"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2 lg:border-b-0 lg:pb-0"
              role="tablist"
              aria-label="Certificate status"
            >
              {(Object.keys(FILTER_LABELS) as CertFilter[]).map((key) => {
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
              <span className="sr-only">Search certificates</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search certificates..."
                aria-label="Search certificates"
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
                <Lock className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">Certificates unavailable</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button type="button" onClick={() => void loadCertificates()} variant="outline">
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
        {!loading && !error && filteredCerts.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center sm:px-8 mt-6">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              {certificates.length === 0 ? 'No certificates yet' : 'No matching certificates'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {certificates.length === 0
                ? 'Certificates are issued automatically when you complete a programme or course. Check back after your next submission.'
                : 'Clear your search query or switch back to All certificates.'}
            </p>
            {certificates.length > 0 && (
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
        {!loading && !error && filteredCerts.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCerts.map((cert) => (
              <article
                key={cert.id}
                className="flex h-full flex-col justify-between rounded-lg border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-gold-500/40 bg-navy-900 text-gold-500">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>

                    <span
                      className={`rounded-sm px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                        cert.isVerified ? 'bg-navy-900 text-white' : 'border border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      {cert.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </div>

                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-warm-600">
                    {cert.programmeName ?? 'General programme'}
                  </p>
                  <h2 className="mt-1 text-base font-semibold text-navy-900">
                    {cert.courseTitle ?? 'Certificate of completion'}
                  </h2>
                  {cert.grade && (
                    <p className="mt-1 text-sm font-semibold text-navy-900">Grade: {cert.grade}</p>
                  )}
                  <p className="mt-1.5 text-sm text-slate-500">
                    Completed {formatDate(cert.completionDate)}
                  </p>

                  <dl className="mt-5 border-t border-slate-100 pt-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-slate-500">Credential ID</dt>
                      <dd className="font-mono font-medium text-navy-900 truncate">
                        {cert.credentialCode ?? 'Pending assignment'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  {cert.certificateUrl ? (
                    <Link
                      to={cert.certificateUrl}
                      className="flex-1 inline-flex h-9 items-center justify-center gap-2 rounded-md border border-navy-900/40 bg-navy-900 px-4 text-xs font-medium text-white hover:bg-navy-800 transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </Link>
                  ) : (
                    <Button
                      type="button"
                      className="flex-1 bg-slate-200 text-slate-900 hover:bg-slate-300"
                    >
                      Coming soon
                    </Button>
                  )}
                  <Button
                    type="button"
                    onClick={() => setSelectedCert(cert)}
                    className="bg-slate-200 text-slate-900 hover:bg-slate-300"
                  >
                    Details
                  </Button>
                  {cert.credentialCode && (
                    <Button
                      type="button"
                      onClick={() => void handleCopyCredential(cert)}
                      className="bg-slate-200 text-slate-900 hover:bg-slate-300"
                    >
                      {copiedId === cert.id ? 'Copied' : 'Copy ID'}
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <MockIndicator message="Preview mode — certificate data is mock." />
      </section>

      {/* Certificate Detail Modal */}
      {selectedCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-4"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-warm-600">
                  Certificate
                </p>
                <h2 id="certificate-detail-title" className="mt-1 text-xl font-semibold text-navy-900">
                  {selectedCert.courseTitle ?? 'Certificate'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label="Close certificate details"
                className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:border-navy-900 hover:text-navy-900"
              >
                <ExternalLink className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <p className="text-slate-500">
                This certificate recognises successful completion of{' '}
                <span className="font-medium text-navy-900">
                  {selectedCert.courseTitle ?? 'the programme'}
                </span>{' '}
                {selectedCert.programmeName ? (
                  <span className="text-slate-500"> under the {selectedCert.programmeName} programme.</span>
                ) : (
                  <span className="text-slate-500">.</span>
                )}
              </p>

              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-md border border-slate-200 p-3">
                  <dt className="text-slate-500">Status</dt>
                  <dd className="mt-0.5 font-semibold text-navy-900">
                    {selectedCert.isVerified ? 'Verified' : 'Pending verification'}
                  </dd>
                </div>
                <div className="rounded-md border border-slate-200 p-3">
                  <dt className="text-slate-500">Grade</dt>
                  <dd className="mt-0.5 font-semibold text-navy-900">
                    {selectedCert.grade ?? '—'}
                  </dd>
                </div>
                <div className="rounded-md border border-slate-200 p-3">
                  <dt className="text-slate-500">Completed</dt>
                  <dd className="mt-0.5 font-semibold text-navy-900">
                    {formatDate(selectedCert.completionDate)}
                  </dd>
                </div>
                <div className="rounded-md border border-slate-200 p-3">
                  <dt className="text-slate-500">Credential ID</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-navy-900 truncate">
                    {selectedCert.credentialCode ?? 'Pending assignment'}
                  </dd>
                </div>
              </dl>

              {selectedCert.certificateUrl && (
                <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-3 text-xs">
                    <Download className="h-4 w-4 text-navy-900" />
                    <span className="font-semibold text-navy-900 truncate min-w-0">
                      {selectedCert.certificateUrl}
                    </span>
                    <Button
                      type="button"
                      className="ml-auto bg-slate-200 text-slate-900 hover:bg-slate-300"
                      onClick={() => {
                        if (selectedCert.certificateUrl) {
                          window.open(selectedCert.certificateUrl, '_blank', 'noopener,noreferrer')
                        }
                      }}
                    >
                      Open certificate
                    </Button>
                  </div>
                </div>
              )}

              {selectedCert.credentialCode && (
                <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                  <div className="min-w-0">
                    <span className="text-slate-500">Credential ID: </span>
                    <span className="font-mono font-semibold text-navy-900 truncate">
                      {selectedCert.credentialCode}
                    </span>
                  </div>
                  <Button
                    type="button"
                    onClick={() => void handleCopyCredential(selectedCert)}
                    className="bg-slate-200 text-slate-900 hover:bg-slate-300"
                  >
                    {copiedId === selectedCert.id ? 'Copied' : 'Copy ID'}
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <Link to="/verify-certificate" className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-navy-900 hover:bg-slate-50 hover:border-navy-900/40">
                Verify certificate
              </Link>
              <Button type="button" onClick={() => setSelectedCert(null)} className="bg-navy-900 text-white hover:bg-navy-800">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  )
}
