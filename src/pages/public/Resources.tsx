
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  ClipboardCheck,
  FileText,
  FolderOpen,
  LockKeyhole,
  Search,
  ShieldCheck,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Input } from '@/components/ui/Input'

type TrackFilter = 'all' | 'privacy' | 'ai' | 'grc'

interface ResourceItem {
  id: string
  track: Exclude<TrackFilter, 'all'>
  trackLabel: string
  type: 'Guide' | 'Reference' | 'Briefing'
  title: string
  summary: string
  status: 'Preview' | 'Cohort Library'
  href: string
  icon: typeof ShieldCheck
}

const RESOURCES: ResourceItem[] = [
  {
    id: 'ndpa-gdpr-map',
    track: 'privacy',
    trackLabel: 'Data Protection & Privacy',
    type: 'Reference',
    title: 'NDPA & UK GDPR Obligation Mapping Note',
    summary:
      'An orientation to lawful bases, transparency notices, records of processing, and cross-border transfer safeguards.',
    status: 'Preview',
    href: '/programmes/data-protection-privacy',
    icon: ShieldCheck,
  },
  {
    id: 'dpia-checklist',
    track: 'privacy',
    trackLabel: 'Data Protection & Privacy',
    type: 'Guide',
    title: 'DPIA Scoping & Threshold Checklist',
    summary:
      'Structured questions for identifying high-risk processing, documenting mitigation controls, and preparing assessment notes.',
    status: 'Cohort Library',
    href: '/admissions',
    icon: FileText,
  },
  {
    id: 'ai-risk-brief',
    track: 'ai',
    trackLabel: 'AI Governance',
    type: 'Briefing',
    title: 'Model Risk, Vendor Due Diligence & Oversight',
    summary:
      'Practical considerations for human oversight, procurement disclosures, evaluation records, and incident escalation.',
    status: 'Preview',
    href: '/programmes/ai-governance',
    icon: BrainCircuit,
  },
  {
    id: 'grc-evidence-note',
    track: 'grc',
    trackLabel: 'Cybersecurity & GRC',
    type: 'Guide',
    title: 'Control Evidence & Risk Register Primer',
    summary:
      'An introduction to security baselines, exception logs, risk registers, and organised audit evidence.',
    status: 'Cohort Library',
    href: '/programmes/cybersecurity-grc',
    icon: LockKeyhole,
  },
]

const FILTER_TABS: ReadonlyArray<{ id: TrackFilter; label: string }> = [
  { id: 'all', label: 'All Resources' },
  { id: 'privacy', label: 'Data Protection & Privacy' },
  { id: 'ai', label: 'AI Governance' },
  { id: 'grc', label: 'Cybersecurity & GRC' },
]

export function ResourcesPage() {
  const [track, setTrack] = useState<TrackFilter>('all')
  const [query, setQuery] = useState('')

  const visibleResources = useMemo(() => {
    const q = query.trim().toLowerCase()

    return RESOURCES.filter((item) => {
      const matchesTrack = track === 'all' || item.track === track

      if (!matchesTrack) return false
      if (!q) return true

      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.trackLabel.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
      )
    })
  }, [track, query])

  const clearFilters = () => {
    setTrack('all')
    setQuery('')
  }

  return (
    <main className="overflow-x-clip bg-white text-[#152238]">
      <SEO
        title="Resources | IDPPAG Academy"
        description="Explore IDPPAG Academy study resources, guides, reference summaries, and further reading across privacy, AI governance, and cybersecurity GRC."
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#F5F3EE]">
        <div className="absolute right-0 top-0 hidden h-full w-[38%] bg-[#EAE5D9] lg:block" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-24">
          <div className="max-w-2xl">
            <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#9A792B]">
              <span className="h-px w-8 bg-[#C6A34A]" />
              Reference & Study Library
            </p>

            <h1 className="font-serif text-4xl leading-[1.12] tracking-tight text-[#101D35] sm:text-5xl lg:text-[3.7rem]">
              Knowledge to
              <span className="block">support practice.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Explore study guides, reference summaries and further reading
              supporting your learning across data protection, AI governance
              and cybersecurity.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#resource-library"
                className="inline-flex h-12 items-center justify-center gap-2 bg-[#101D35] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1B3154]"
              >
                Explore resources
                <ArrowRight className="h-4 w-4" />
              </a>

              <Link
                to="/programmes"
                className="inline-flex h-12 items-center justify-center border border-[#C9C4B8] px-6 text-sm font-semibold text-[#101D35] transition-colors hover:border-[#101D35] hover:bg-white"
              >
                View programmes
              </Link>
            </div>
          </div>

          {/* Hero feature */}
          <div className="relative hidden lg:block">
            <div className="ml-auto max-w-md border border-[#D8D1C3] bg-white p-8 shadow-[0_18px_50px_rgba(16,29,53,0.07)]">
              <div className="flex h-12 w-12 items-center justify-center bg-[#F5F1E7] text-[#9A792B]">
                <BookOpen className="h-5 w-5" />
              </div>

              <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
                Learn. Explore. Apply.
              </p>

              <h2 className="mt-3 font-serif text-2xl leading-snug text-[#101D35]">
                Build knowledge beyond the classroom.
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-600">
                Use selected reference materials and practical learning
                topics to strengthen your understanding of professional
                governance and compliance.
              </p>

              <div className="mt-7 grid grid-cols-2 border-t border-slate-100 pt-5">
                <div>
                  <p className="font-serif text-3xl text-[#101D35]">03</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Academic tracks
                  </p>
                </div>

                <div className="border-l border-slate-100 pl-5">
                  <p className="font-serif text-3xl text-[#101D35]">04</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Featured resources
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-12 lg:items-center lg:px-10 lg:py-20">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
              The learning library
            </p>

            <h2 className="mt-4 max-w-2xl font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
              Useful references for informed professional practice.
            </h2>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-slate-600 sm:text-base">
              Our resource collection introduces important concepts,
              regulatory considerations and practical approaches relevant
              to the work covered across our academic tracks.
            </p>
          </div>

          <div className="border border-slate-200 bg-[#F7F8FA] p-6 sm:p-7 lg:col-span-5">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-5">
              <div className="flex h-11 w-11 items-center justify-center bg-[#F0EBDD] text-[#9A792B]">
                <FolderOpen className="h-5 w-5" />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A792B]">
                  Cohort library
                </p>
                <h3 className="mt-1 font-serif text-xl text-[#101D35]">
                  Additional learning materials
                </h3>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-600">
              Enrolled learners are intended to access additional templates,
              assessment resources and study materials through the cohort
              learning environment.
            </p>

            <Link
              to="/admissions"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
            >
              Explore admissions
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Resource library */}
      <section
        id="resource-library"
        className="scroll-mt-20 bg-[#F5F3EE]"
      >
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
              Explore the library
            </p>

            <h2 className="mt-3 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
              Find a learning resource.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              Browse by academic track or search for a particular topic,
              guide or reference.
            </p>
          </div>

          <MockIndicator message="Preview mode — Resource summaries are currently displayed as static content. Downloadable cohort materials are not yet connected." />

          {/* Search and filters */}
          <div className="mt-8 border border-slate-200 bg-white p-5 sm:p-7">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="font-serif text-xl text-[#101D35]">
                    Search the library
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Find resources by title, subject or content.
                  </p>
                </div>

                <p
                  className="text-xs font-medium text-slate-500"
                  aria-live="polite"
                >
                  Showing {visibleResources.length}{' '}
                  {visibleResources.length === 1 ? 'resource' : 'resources'}
                </p>
              </div>

              <div className="relative max-w-xl">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search guides, topics or references..."
                  aria-label="Search resources"
                  className="h-12 border-slate-200 bg-[#F7F8FA] pl-10 focus:bg-white"
                />
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A792B]">
                  Filter by academic track
                </p>

                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Filter resources by academic track"
                >
                  {FILTER_TABS.map((tab) => {
                    const active = track === tab.id

                    return (
                      <button
                        key={tab.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setTrack(tab.id)}
                        className={[
                          'border px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A34A] focus-visible:ring-offset-2',
                          active
                            ? 'border-[#101D35] bg-[#101D35] text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-[#C6A34A] hover:bg-[#FAF9F6] hover:text-[#101D35]',
                        ].join(' ')}
                      >
                        {tab.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Resource results */}
          <div className="mt-10">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A792B]">
                  Study materials
                </p>

                <h2 className="mt-2 font-serif text-2xl text-[#101D35] sm:text-3xl">
                  Curated resource library
                </h2>
              </div>

              <p className="text-sm text-slate-500">
                {visibleResources.length} available listings
              </p>
            </div>

            <div className="grid items-start gap-8 lg:grid-cols-12">
              {/* Main resource column */}
              <div className="space-y-6 lg:col-span-8">
                <div className="flex flex-col gap-4 border border-slate-200 bg-white p-5 sm:flex-row sm:items-start sm:p-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#F0EBDD] text-[#9A792B]">
                    <FolderOpen className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="font-serif text-xl text-[#101D35]">
                      Enrolled cohort materials
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-slate-600">
                      Additional templates, assessment resources and study
                      materials are intended for enrolled learners. The
                      downloadable cohort library is not yet available in
                      this preview.
                    </p>

                    <Link
                      to="/admissions"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
                    >
                      Explore admissions
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                {visibleResources.length === 0 ? (
                  <div className="border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center bg-[#F5F3EE] text-slate-500">
                      <BookOpen className="h-6 w-6" />
                    </div>

                    <h3 className="mt-5 font-serif text-xl text-[#101D35]">
                      No matching resources
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-sm leading-7 text-slate-500">
                      We couldn't find a resource matching your search.
                      Try another keyword or reset the filters.
                    </p>

                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
                    >
                      Reset search and filters
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2">
                    {visibleResources.map((item) => {
                      const Icon = item.icon

                      return (
                        <article
                          key={item.id}
                          className="flex h-full flex-col border border-slate-200 bg-white p-5 transition-shadow duration-200 hover:shadow-[0_12px_30px_rgba(16,29,53,0.07)] sm:p-6"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#F0EBDD] text-[#101D35]">
                              <Icon className="h-5 w-5" />
                            </div>

                            <span className="border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-500">
                              {item.type}
                            </span>
                          </div>

                          <div className="mt-6 flex-1">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A792B]">
                              {item.trackLabel}
                            </p>

                            <h3 className="mt-3 font-serif text-xl leading-snug text-[#101D35]">
                              {item.title}
                            </h3>

                            <p className="mt-3 text-sm leading-7 text-slate-600">
                              {item.summary}
                            </p>
                          </div>

                          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                            <span
                              className={`text-xs font-medium ${
                                item.status === 'Preview'
                                  ? 'text-emerald-700'
                                  : 'text-slate-500'
                              }`}
                            >
                              {item.status === 'Preview'
                                ? 'Preview available'
                                : 'Cohort material'}
                            </span>

                            <Link
                              to={item.href}
                              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
                            >
                              Explore
                              <ArrowUpRight className="h-4 w-4" />
                            </Link>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Supporting information */}
              <aside className="space-y-5 lg:col-span-4">
                <div className="bg-[#101D35] p-6 text-white sm:p-7">
                  <div className="flex items-center gap-3 border-b border-white/15 pb-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-white/10 text-[#DCC47F]">
                      <ClipboardCheck className="h-5 w-5" />
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DCC47F]">
                        Learning support
                      </p>

                      <h2 className="mt-1 font-serif text-xl text-white">
                        Knowledge into practice
                      </h2>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-7 text-slate-300">
                    Reference materials can help learners understand key
                    concepts, explore practical examples and prepare for
                    programme activities.
                  </p>

                  <div className="mt-7 space-y-3">
                    <Link
                      to="/how-it-works"
                      className="inline-flex h-12 w-full items-center justify-center gap-2 bg-[#C6A34A] px-4 text-sm font-semibold text-[#101D35] transition-colors hover:bg-[#DCC47F]"
                    >
                      Explore how it works
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    <Link
                      to="/login"
                      className="inline-flex h-12 w-full items-center justify-center border border-white/30 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      Student portal login
                    </Link>
                  </div>
                </div>

                <div className="border border-slate-200 bg-white p-6">
                  <div className="flex h-11 w-11 items-center justify-center bg-[#F0EBDD] text-[#101D35]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>

                  <h3 className="mt-5 font-serif text-xl text-[#101D35]">
                    Suggest a reference
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Have a regulatory briefing, research paper or governance
                    checklist to recommend?
                  </p>

                  <Link
                    to="/contact"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
                  >
                    Contact the academic team
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="border border-slate-200 bg-[#F7F8FA] p-6">
                  <div className="flex h-11 w-11 items-center justify-center bg-[#F0EBDD] text-[#101D35]">
                    <BookOpen className="h-5 w-5" />
                  </div>

                  <h3 className="mt-5 font-serif text-xl text-[#101D35]">
                    Explore academic tracks
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Discover the areas of study covered by the Academy.
                  </p>

                  <Link
                    to="/programmes"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
                  >
                    View all programmes
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-16 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
              Continue learning
            </p>

            <h2 className="mt-3 font-serif text-2xl leading-tight text-[#101D35] sm:text-3xl">
              Take the next step in your professional development.
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Explore our specialist programmes and discover how structured
              learning can strengthen your professional knowledge.
            </p>
          </div>

          <Link
            to="/programmes"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 bg-[#101D35] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1B3154]"
          >
            Explore programmes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  )
}

export default ResourcesPage
