
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FolderKanban,
  LockKeyhole,
  Search,
  ShieldCheck,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { supabase, isSupabaseReady } from '@/lib/supabase'

interface ProgrammeRow {
  id: string
  title?: string | null
  name?: string | null
  slug?: string | null
  summary?: string | null
  description?: string | null
  code?: string | null
  status?: string | null
  duration_days?: number | null
  fee_label?: string | null
}

type TrackFilter = 'all' | 'privacy' | 'ai' | 'grc'

const FILTER_TABS: ReadonlyArray<{ id: TrackFilter; label: string }> = [
  { id: 'all', label: 'All programmes' },
  { id: 'privacy', label: 'Data Protection & Privacy' },
  { id: 'ai', label: 'AI Governance' },
  { id: 'grc', label: 'Cybersecurity & GRC' },
]

const CORE_PROGRAMMES = [
  {
    id: 'track-privacy',
    code: '01',
    category: 'privacy' as const,
    badge: 'Flagship Track',
    title: 'Data Protection & Privacy',
    subtitle: 'Nigerian NDPA & UK GDPR Compliance',
    slug: 'data-protection-privacy',
    duration: '30-Day Fixed Cohort',
    passMark: '70% Rubric Pass',
    finalProject:
      'Organisational NDPA / UK GDPR compliance assessment',
    summary:
      'Practical governance, lawful basis mapping, DPIAs, cross-border transfer controls, breach workflows, and regulatory readiness for DPOs, counsel, and operators.',
    modules: [
      'Foundations, roles & statutory scope',
      'Lawful processing, consent & notices',
      'DPIAs, records of processing & transfers',
      'Data subject rights & breach response',
    ],
    icon: ShieldCheck,
    photo:
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'track-ai',
    code: '02',
    category: 'ai' as const,
    badge: 'Governance & Assurance',
    title: 'AI Governance',
    subtitle: 'Responsible AI, Risk & Accountability',
    slug: 'ai-governance',
    duration: '30-Day Fixed Cohort',
    passMark: '70% Rubric Pass',
    finalProject:
      'AI governance framework & risk-management plan',
    summary:
      'Structured controls for model risk, algorithmic transparency, vendor assurance, human-in-the-loop oversight, and policy documentation.',
    modules: [
      'AI lifecycle risks & classification',
      'Policy guardrails & procurement due diligence',
      'Bias testing, documentation & auditability',
      'Oversight, incident escalation & assurance',
    ],
    icon: BrainCircuit,
    photo:
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'track-grc',
    code: '03',
    category: 'grc' as const,
    badge: 'Security & Controls',
    title: 'Cybersecurity & GRC',
    subtitle: 'Information Security, Risk & Controls',
    slug: 'cybersecurity-grc',
    duration: '30-Day Fixed Cohort',
    passMark: '70% Rubric Pass',
    finalProject:
      'Gap assessment, risk register & GRC roadmap',
    summary:
      'Information security governance, risk registers, control testing, third-party assurance, and executive reporting for resilient institutions.',
    modules: [
      'Security governance & control baselines',
      'Risk identification, scoring & treatment',
      'Evidence collection, audits & exceptions',
      'Resilience roadmaps & board reporting',
    ],
    icon: LockKeyhole,
    photo:
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80',
  },
]

const STANDARDS = [
  {
    icon: CalendarClock,
    title: '30-Day Timetable',
    description:
      'Fixed cohort deadlines, audit logs, approved extension records, and post-cohort revision access.',
  },
  {
    icon: ClipboardCheck,
    title: 'Scenario-Based Exams',
    description:
      'Select one of three module scenarios, submit evidence, and meet the applicable marking threshold.',
  },
  {
    icon: FolderKanban,
    title: 'Professional Portfolio',
    description:
      'Passed module work builds your verifiable portfolio alongside milestone and completion badges.',
  },
  {
    icon: FileCheck2,
    title: 'Assessor Sign-Off',
    description:
      'Certificates follow human final-project approval and eligibility verification.',
  },
]

export function ProgrammesPage() {
  const [filter, setFilter] = useState<TrackFilter>('all')
  const [query, setQuery] = useState('')
  const [dbProgrammes, setDbProgrammes] = useState<ProgrammeRow[]>([])
  const [loadingDb, setLoadingDb] = useState(true)
  const [isMockMode, setIsMockMode] = useState(!isSupabaseReady)

  useEffect(() => {
    let active = true

    async function loadProgrammes() {
      if (!isSupabaseReady || !supabase) {
        if (active) {
          setIsMockMode(true)
          setLoadingDb(false)
        }
        return
      }

      try {
        const { data, error } = await supabase
          .from('programmes')
          .select('id, title, name, slug, summary, description, code, status')
          .eq('status', 'published')

        if (!active) return

        if (error) {
          setIsMockMode(true)
          setDbProgrammes([])
        } else {
          setIsMockMode(false)
          setDbProgrammes((data as ProgrammeRow[]) ?? [])
        }
      } catch {
        if (active) {
          setIsMockMode(true)
          setDbProgrammes([])
        }
      } finally {
        if (active) setLoadingDb(false)
      }
    }

    void loadProgrammes()

    return () => {
      active = false
    }
  }, [])

  const filteredCore = useMemo(() => {
    const q = query.trim().toLowerCase()

    return CORE_PROGRAMMES.filter((item) => {
      const matchesCategory =
        filter === 'all' || item.category === filter

      if (!matchesCategory) return false
      if (!q) return true

      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.modules.some((module) =>
          module.toLowerCase().includes(q),
        )
      )
    })
  }, [filter, query])

  const extraCohorts = useMemo(() => {
    const coreSlugs = new Set(CORE_PROGRAMMES.map((p) => p.slug))
    const coreTitles = new Set(
      CORE_PROGRAMMES.map((p) => p.title.toLowerCase()),
    )

    const q = query.trim().toLowerCase()

    return dbProgrammes.filter((row) => {
      const slug = (row.slug || '').toLowerCase()
      const title = (row.title || row.name || '').toLowerCase()

      if (coreSlugs.has(slug) || coreTitles.has(title)) return false

      if (!q) return true

      const text = [
        title,
        row.summary || '',
        row.description || '',
      ]
        .join(' ')
        .toLowerCase()

      return text.includes(q)
    })
  }, [dbProgrammes, query])

  const resetFilters = () => {
    setFilter('all')
    setQuery('')
  }

  return (
    <main className="overflow-x-clip bg-white text-[#152238]">
      <SEO
        title="Professional Programmes | IDPPAG Academy"
        description="Explore professional learning pathways in Data Protection and Privacy, AI Governance, and Cybersecurity and GRC at IDPPAG Academy."
      />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#F5F3EE]">
        <div className="absolute right-0 top-0 hidden h-full w-[42%] bg-[#EAE5D9] lg:block" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:px-10 lg:py-24">

          <div className="relative z-10">
            {/* {isMockMode && (
              <div className="mb-5 inline-flex items-center gap-2 border border-[#C6A34A]/40 bg-white px-3 py-2 text-xs font-semibold text-[#8A6A22]">
                <span className="h-2 w-2 rounded-full bg-[#C6A34A]" />
                Preview mode
              </div>
            )} */}

            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#C6A34A]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A6A22]">
                IDPPAG Academy · Professional Programmes
              </span>
            </div>

            <h1 className="max-w-2xl font-serif text-[2.65rem] font-medium leading-[1.12] tracking-[-0.045em] text-[#101D35] sm:text-5xl lg:text-[4.1rem]">
              Develop expertise for a more
              <span className="text-[#A78332]">
                {' '}trusted digital future.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Explore structured professional learning pathways in
              data protection, artificial intelligence governance and
              cybersecurity. Build practical knowledge that translates
              into responsible professional action.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/admissions"
                className="group inline-flex h-13 items-center justify-center gap-3 rounded-md bg-[#101D35] px-7 text-sm font-semibold text-white transition hover:bg-[#263750] focus:outline-none focus:ring-2 focus:ring-[#C6A34A] focus:ring-offset-2"
              >
                Apply & enrol
                <ArrowUpRight className="h-4 w-4 text-[#E1C779] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>

              <Link
                to="/how-it-works"
                className="inline-flex h-13 items-center justify-center gap-2 rounded-md border border-[#101D35]/20 bg-white/60 px-7 text-sm font-semibold text-[#101D35] transition hover:border-[#C6A34A] hover:bg-white"
              >
                Understand how it works
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 border-t border-[#101D35]/10 pt-6">
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-600 sm:text-sm">
                {[
                  'Structured curriculum',
                  'Practical assessment',
                  'Professional development',
                ].map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-2"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#A78332]" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* HERO IMAGE */}
          <div className="relative z-10">
            <div className="relative overflow-hidden rounded-sm bg-[#101D35] shadow-[0_25px_70px_rgba(16,29,53,0.18)]">
              <img
                src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1400&q=85"
                alt="Professionals participating in an academic learning programme"
                className="h-[350px] w-full object-cover sm:h-[450px] lg:h-[530px]"
                fetchPriority="high"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#101D35]/85 via-[#101D35]/10 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-9">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E1C779]">
                  Knowledge. Practice. Impact.
                </p>

                <h2 className="mt-3 max-w-md font-serif text-2xl leading-snug text-white sm:text-3xl">
                  Professional learning designed around real-world challenges.
                </h2>

                <Link
                  to="/about"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-[#E1C779]"
                >
                  Discover the Academy
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 hidden w-52 border border-[#C6A34A]/40 bg-white p-4 shadow-lg sm:block lg:-left-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9A792B]">
                Our learning model
              </p>

              <p className="mt-2 text-sm font-semibold leading-6 text-[#101D35]">
                Structured learning. Practical demonstration.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PROGRAMME POSITIONING */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-0 px-5 sm:px-8 md:grid-cols-3 lg:px-10">
          {[
            {
              title: 'Our specialisations',
              detail: 'Three professional learning tracks',
            },
            {
              title: 'Our approach',
              detail: 'Structured and applied learning',
            },
            {
              title: 'Our objective',
              detail: 'Demonstrable professional capability',
            },
          ].map((item, index) => (
            <div
              key={item.title}
              className={`py-6 md:px-7 ${
                index !== 0
                  ? 'border-t border-slate-200 md:border-l md:border-t-0'
                  : ''
              }`}
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#A78332]">
                {item.title}
              </p>
              <p className="mt-2 text-sm font-semibold text-[#101D35]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* PROGRAMME INTRODUCTION */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-20">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Academic programmes
            </p>

            <h2 className="mt-5 font-serif text-3xl leading-tight tracking-tight text-[#101D35] sm:text-4xl lg:text-[2.8rem]">
              Choose a specialisation that moves your career forward.
            </h2>
          </div>

          <div>
            <p className="text-base leading-8 text-slate-600 sm:text-lg">
              Digital trust requires more than general technical knowledge.
              It requires professionals who understand the principles,
              responsibilities, controls and governance frameworks behind
              modern organisations.
            </p>

            <p className="mt-5 text-base leading-8 text-slate-600">
              Our learning pathways are designed to connect professional
              concepts with structured modules, scenario-based assessments
              and applied project work.
            </p>
          </div>
        </div>

        <div className="mt-14 grid gap-8 border-t border-slate-200 pt-9 sm:grid-cols-3 sm:gap-10">
          {[
            {
              number: '01',
              title: 'Understand',
              description:
                'Build a strong understanding of the principles, frameworks and professional responsibilities in your chosen field.',
            },
            {
              number: '02',
              title: 'Apply',
              description:
                'Connect your knowledge to practical scenarios, assessments and realistic professional challenges.',
            },
            {
              number: '03',
              title: 'Demonstrate',
              description:
                'Develop evidence of your capability through portfolio submissions and final project work.',
            },
          ].map((item) => (
            <article key={item.number}>
              <span className="text-xs font-bold tracking-[0.16em] text-[#A78332]">
                {item.number}
              </span>

              <h3 className="mt-4 text-lg font-semibold text-[#101D35]">
                {item.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* SEARCH AND FILTER */}
      <section
        id="programme-catalogue"
        className="border-y border-slate-200 bg-[#F7F8FA] scroll-mt-24"
      >
        <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8 lg:px-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
                Find your pathway
              </p>

              <h2 className="mt-2 text-xl font-semibold text-[#101D35]">
                Explore our programmes
              </h2>
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search programmes or modules..."
                aria-label="Search programmes or modules"
                className="h-12 w-full rounded-md border border-slate-200 bg-white pl-10 pr-4 text-sm text-[#101D35] outline-none transition placeholder:text-slate-400 focus:border-[#C6A34A] focus:ring-2 focus:ring-[#C6A34A]/15"
              />
            </div>
          </div>

          <div
            className="mt-6 flex gap-2 overflow-x-auto pb-2"
            role="tablist"
            aria-label="Programme tracks"
          >
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.id

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`shrink-0 border px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'border-[#101D35] bg-[#101D35] text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-[#C6A34A] hover:text-[#101D35]'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* FEATURED PROGRAMMES */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Featured tracks
            </p>

            <h2 className="mt-4 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
              Develop expertise in the areas shaping digital trust.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              Explore the curriculum, learning outcomes and practical
              expectations of each professional pathway.
            </p>
          </div>

          <span className="text-sm font-medium text-slate-500">
            {filteredCore.length} of 3 featured tracks
          </span>
        </div>

        <div className="mt-12 grid gap-7 lg:grid-cols-3">
          {filteredCore.length === 0 ? (
            <div className="col-span-full border border-dashed border-slate-300 bg-[#F7F8FA] p-10 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-slate-400" />

              <h3 className="mt-4 text-lg font-semibold text-[#101D35]">
                No matching programmes
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Try another search term or view all available tracks.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 text-sm font-bold text-[#9A792B] hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredCore.map((prog) => {
              const Icon = prog.icon

              return (
                <article
                  key={prog.id}
                  className="group flex h-full flex-col border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-[#C6A34A]/70 hover:shadow-[0_18px_45px_rgba(16,29,53,0.08)]"
                >
                  {/* Programme image */}
                  <div className="relative h-52 overflow-hidden bg-[#101D35]">
                    <img
                      src={prog.photo}
                      alt={prog.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#101D35]/90 via-[#101D35]/20 to-[#101D35]/10" />

                    <div className="absolute left-5 top-5">
                      <span className="border border-white/20 bg-[#101D35]/85 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#E1C779]">
                        Track {prog.code}
                      </span>
                    </div>

                    <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/20 bg-white/10 text-[#E1C779] backdrop-blur-sm">
                        <Icon className="h-5 w-5" />
                      </div>

                      <span className="text-xs font-semibold text-white">
                        {prog.subtitle}
                      </span>
                    </div>
                  </div>

                  {/* Programme content */}
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9A792B]">
                        {prog.badge}
                      </span>

                      <span className="text-xs font-semibold text-slate-400">
                        {prog.code} / 03
                      </span>
                    </div>

                    <h3 className="mt-4 font-serif text-2xl leading-tight text-[#101D35]">
                      {prog.title}
                    </h3>

                    <p className="mt-4 text-sm leading-7 text-slate-600">
                      {prog.summary}
                    </p>

                    {/* Programme details */}
                    <div className="mt-6 grid grid-cols-2 gap-4 border-y border-slate-200 py-5">
                      <div>
                        <CalendarClock className="mb-2 h-4 w-4 text-[#A78332]" />

                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Duration
                        </p>

                        <p className="mt-1 text-xs font-semibold leading-5 text-[#101D35]">
                          {prog.duration}
                        </p>
                      </div>

                      <div>
                        <CheckCircle2 className="mb-2 h-4 w-4 text-[#A78332]" />

                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Pass threshold
                        </p>

                        <p className="mt-1 text-xs font-semibold leading-5 text-[#101D35]">
                          {prog.passMark}
                        </p>
                      </div>
                    </div>

                    {/* Core modules */}
                    <div className="mt-6">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                        Core modules
                      </p>

                      <ul className="mt-4 space-y-3">
                        {prog.modules.map((module) => (
                          <li
                            key={module}
                            className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                          >
                            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#A78332]" />

                            <span>{module}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Final project */}
                    <div className="mt-7 border border-[#C6A34A]/30 bg-[#F5F3EE] p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#8A6A22]">
                        Final project deliverable
                      </p>

                      <p className="mt-2 text-sm font-semibold leading-6 text-[#101D35]">
                        {prog.finalProject}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-auto flex flex-col gap-4 border-t border-slate-200 pt-6 mt-7">
                      <Link
                        to={`/programmes/${prog.slug}`}
                        className="inline-flex items-center gap-2 text-sm font-bold text-[#101D35] transition hover:text-[#9A792B]"
                      >
                        Explore syllabus
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>

                      <Link
                        to={`/apply/${prog.slug}`}
                        className="inline-flex h-11 items-center justify-center gap-2 bg-[#101D35] px-5 text-sm font-semibold text-white transition hover:bg-[#263750]"
                      >
                        Apply for this programme
                        <ArrowRight className="h-4 w-4 text-[#E1C779]" />
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })
          )}
        </div>

        {/* ADDITIONAL PROGRAMMES */}
        {!loadingDb && extraCohorts.length > 0 && (
          <div className="mt-16 border-t border-slate-200 pt-10">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
                  Extended catalogue
                </p>

                <h2 className="mt-3 font-serif text-2xl text-[#101D35] sm:text-3xl">
                  More learning opportunities.
                </h2>
              </div>

              <span className="text-sm text-slate-500">
                {extraCohorts.length} additional programmes
              </span>
            </div>

            <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {extraCohorts.map((row) => (
                <Link
                  key={row.id}
                  to={
                    row.slug
                      ? `/programmes/${row.slug}`
                      : '/admissions'
                  }
                  className="group border border-slate-200 bg-white p-6 transition hover:border-[#C6A34A] hover:shadow-[0_12px_30px_rgba(16,29,53,0.06)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-semibold text-[#101D35]">
                      {row.title || row.name || 'Professional programme'}
                    </h3>

                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-[#9A792B]" />
                  </div>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {row.summary ||
                      row.description ||
                      'Explore programme details and learning outcomes.'}
                  </p>

                  <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#9A792B]">
                    View programme
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ACADEMIC STANDARDS */}
      <section className="bg-[#F7F8FA] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
                Operating standards
              </p>

              <h2 className="mt-4 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
                Built into every learning pathway.
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                Each programme follows an organised academic process
                designed to support consistency, practical application
                and credible assessment.
              </p>
            </div>

            <Link
              to="/verify-certificate"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#101D35] transition hover:text-[#9A792B]"
            >
              Verify a certificate
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {STANDARDS.map((standard, index) => {
              const Icon = standard.icon

              return (
                <article key={standard.title} className="group">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-5">
                    <Icon
                      className="h-6 w-6 text-[#A78332]"
                      strokeWidth={1.6}
                    />

                    <span className="text-xs font-semibold tracking-[0.15em] text-slate-300">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold text-[#101D35]">
                    {standard.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {standard.description}
                  </p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* LEARNING JOURNEY CTA */}
      <section className="bg-[#101D35]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-9 px-5 py-16 sm:px-8 sm:py-20 lg:flex-row lg:items-center lg:px-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E1C779]">
              Admissions & cohorts
            </p>

            <h2 className="mt-5 font-serif text-3xl leading-tight text-white sm:text-4xl">
              Take the next step in your professional development.
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Explore the entry requirements, understand the learning
              expectations and begin your application to IDPPAG Academy.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Link
              to="/admissions"
              className="inline-flex h-12 items-center justify-center gap-2 bg-[#C6A34A] px-7 text-sm font-bold text-[#101D35] transition hover:bg-[#DCC47F]"
            >
              Explore admissions
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <Link
              to="/how-it-works"
              className="inline-flex h-12 items-center justify-center gap-2 border border-white/30 px-7 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              How learning works
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
