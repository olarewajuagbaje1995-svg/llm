
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  LockKeyhole,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Input } from '@/components/ui/Input'

type DisciplineFilter = 'all' | 'privacy' | 'ai' | 'grc'

interface FacultyTrack {
  id: string
  discipline: DisciplineFilter
  code: string
  roleLabel: string
  title: string
  focus: string
  href: string
  icon: typeof ShieldCheck
  responsibilities: string[]
}

const FACULTY_TRACKS: FacultyTrack[] = [
  {
    id: 'faculty-privacy',
    discipline: 'privacy',
    code: 'TRACK 01',
    roleLabel: 'Practitioner Faculty & Assessors',
    title: 'Data Protection & Privacy Faculty',
    focus: 'Nigerian NDPA, UK GDPR, DPIAs & Cross-Border Governance',
    href: '/programmes/data-protection-privacy',
    icon: ShieldCheck,
    responsibilities: [
      'Module instruction on lawful bases, notices, and DSAR workflows',
      'Scenario feedback across privacy impact submissions',
      'Human review of organisational compliance final projects',
    ],
  },
  {
    id: 'faculty-ai',
    discipline: 'ai',
    code: 'TRACK 02',
    roleLabel: 'Governance & Assurance Faculty',
    title: 'AI Governance Faculty',
    focus: 'Model Risk, Algorithmic Accountability & Assurance',
    href: '/programmes/ai-governance',
    icon: BrainCircuit,
    responsibilities: [
      'Facilitating cohort discussions on AI risk controls',
      'Rubric marking for vendor due diligence and oversight memos',
      'Review of governance frameworks and risk plans',
    ],
  },
  {
    id: 'faculty-grc',
    discipline: 'grc',
    code: 'TRACK 03',
    roleLabel: 'Security & Audit Faculty',
    title: 'Cybersecurity & GRC Faculty',
    focus: 'Control Testing, Risk Registers & Resilience Roadmaps',
    href: '/programmes/cybersecurity-grc',
    icon: LockKeyhole,
    responsibilities: [
      'Guided walkthroughs of evidence collection and control mapping',
      'Assessment moderation against the academic threshold',
      'Final capstone evaluation prior to certificate issuance',
    ],
  },
]

const GOVERNANCE_ROLES = [
  {
    icon: BookOpenCheck,
    role: 'Instructors & Facilitators',
    detail:
      'Deliver structured lessons, cohort briefings, and academic guidance for assigned programmes.',
  },
  {
    icon: ClipboardCheck,
    role: 'Qualified Assessors',
    detail:
      'Evaluate scenario submissions and review final projects against approved academic rubrics.',
  },
  {
    icon: ShieldCheck,
    role: 'Academic Quality Assurance',
    detail:
      'Maintain assessment standards, moderation records, extension approvals, and academic integrity.',
  },
]

const FILTERS: { key: DisciplineFilter; label: string }[] = [
  { key: 'all', label: 'All disciplines' },
  { key: 'privacy', label: 'Data Protection & Privacy' },
  { key: 'ai', label: 'AI Governance' },
  { key: 'grc', label: 'Cybersecurity & GRC' },
]

export function FacultyPage() {
  const [discipline, setDiscipline] = useState<DisciplineFilter>('all')
  const [query, setQuery] = useState('')

  const visibleTracks = useMemo(() => {
    const q = query.trim().toLowerCase()

    return FACULTY_TRACKS.filter((item) => {
      const matchesDiscipline =
        discipline === 'all' || item.discipline === discipline

      if (!matchesDiscipline) return false
      if (!q) return true

      return (
        item.title.toLowerCase().includes(q) ||
        item.focus.toLowerCase().includes(q) ||
        item.roleLabel.toLowerCase().includes(q) ||
        item.responsibilities.some((r) => r.toLowerCase().includes(q))
      )
    })
  }, [discipline, query])

  const clearFilters = () => {
    setDiscipline('all')
    setQuery('')
  }

  return (
    <main className="overflow-x-clip bg-white text-[#152238]">
      <SEO
        title="Faculty | IDPPAG Academy"
        description="Discover the academic disciplines, teaching roles, assessment standards and governance structure at IDPPAG Academy."
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#F5F3EE]">
        <div className="absolute right-0 top-0 hidden h-full w-[38%] bg-[#EAE5D9] lg:block" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-24">
          <div className="max-w-2xl">
            <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#9A792B]">
              <span className="h-px w-8 bg-[#C6A34A]" />
              Faculty & Academic Board
            </p>

            <h1 className="font-serif text-4xl leading-[1.12] tracking-tight text-[#101D35] sm:text-5xl lg:text-[3.7rem]">
              Practitioners.
              <span className="block">Knowledge.</span>
              <span className="block">Academic Excellence.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Our academic programmes bring together specialist knowledge
              in data protection, AI governance and cybersecurity, supported
              by practitioner-led instruction and human academic assessment.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/programmes"
                className="inline-flex h-12 items-center justify-center gap-2 bg-[#101D35] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1B3154]"
              >
                Explore programmes
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/admissions"
                className="inline-flex h-12 items-center justify-center border border-[#C9C4B8] px-6 text-sm font-semibold text-[#101D35] transition-colors hover:border-[#101D35] hover:bg-white"
              >
                Admissions
              </Link>
            </div>
          </div>

          {/* Hero feature */}
          <div className="relative hidden lg:block">
            <div className="ml-auto max-w-md border border-[#D8D1C3] bg-white p-8 shadow-[0_18px_50px_rgba(16,29,53,0.07)]">
              <div className="flex h-12 w-12 items-center justify-center bg-[#F5F1E7] text-[#9A792B]">
                <Users className="h-5 w-5" />
              </div>

              <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
                Our academic approach
              </p>

              <h2 className="mt-3 font-serif text-2xl leading-snug text-[#101D35]">
                Professional expertise meets academic accountability.
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-600">
                Specialist teaching, structured assessments and independent
                human review support practical learning across our
                professional programmes.
              </p>

              <div className="mt-7 grid grid-cols-2 border-t border-slate-100 pt-5">
                <div>
                  <p className="font-serif text-3xl text-[#101D35]">03</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Specialist disciplines
                  </p>
                </div>

                <div className="border-l border-slate-100 pl-5">
                  <p className="font-serif text-2xl text-[#101D35]">
                    Human
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Academic review
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Academic approach */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-12 lg:items-center lg:px-10 lg:py-24">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
              The IDPPAG academic framework
            </p>

            <h2 className="mt-4 max-w-2xl font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
              Learning grounded in professional practice and academic rigour.
            </h2>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-slate-600 sm:text-base">
              IDPPAG Academy brings together specialist teaching, structured
              assessments and independent human review to support practical
              learning across its professional programmes.
            </p>

            <p className="mt-4 max-w-2xl text-sm leading-8 text-slate-600 sm:text-base">
              Automated quizzes support learning and evaluation, while final
              project decisions remain subject to authorised human academic
              assessment.
            </p>

            <Link
              to="/programmes"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
            >
              Discover our programmes
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="border border-slate-200 bg-[#F7F8FA] p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-5">
              <div className="flex h-11 w-11 items-center justify-center bg-[#F0EBDD] text-[#9A792B]">
                <ShieldCheck className="h-5 w-5" />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A792B]">
                  Academic standard
                </p>
                <h3 className="mt-1 font-serif text-xl text-[#101D35]">
                  Human-led assessment
                </h3>
              </div>
            </div>

            <div className="space-y-5 pt-6">
              <div className="flex gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#A78332]" />
                <p className="text-sm leading-7 text-slate-600">
                  Structured learning and programme-specific instruction.
                </p>
              </div>

              <div className="flex gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#A78332]" />
                <p className="text-sm leading-7 text-slate-600">
                  Scenario-based assessment and practical submissions.
                </p>
              </div>

              <div className="flex gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#A78332]" />
                <p className="text-sm leading-7 text-slate-600">
                  Human review of final projects and academic outcomes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Faculty disciplines */}
      <section className="bg-[#F5F3EE]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
              Academic disciplines
            </p>

            <h2 className="mt-3 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
              Our faculty specialisations.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              Explore the professional disciplines covered by IDPPAG Academy
              and the academic responsibilities associated with each
              programme.
            </p>
          </div>

          <MockIndicator message="Preview mode — Faculty discipline information is currently static. Published instructor assignments will appear on the relevant programme pages." />

          {/* Search and filters */}
          <div className="mt-8 border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="font-serif text-xl text-[#101D35]">
                    Find a discipline
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Search by programme, expertise or responsibility.
                  </p>
                </div>

                <span className="text-xs font-medium text-slate-500">
                  {visibleTracks.length} of {FACULTY_TRACKS.length} disciplines
                </span>
              </div>

              <div className="relative max-w-lg">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search faculty disciplines..."
                  className="bg-[#F7F8FA] pl-9"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {FILTERS.map(({ key, label }) => {
                  const active = discipline === key

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDiscipline(key)}
                      aria-pressed={active}
                      className={`border px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                        active
                          ? 'border-[#101D35] bg-[#101D35] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-[#C6A34A] hover:bg-[#FAF9F6]'
                      }`}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Faculty cards */}
          {visibleTracks.length > 0 ? (
            <div className="mt-8 grid gap-5 lg:grid-cols-3">
              {visibleTracks.map((item) => {
                const Icon = item.icon

                return (
                  <article
                    key={item.id}
                    className="flex h-full flex-col border border-slate-200 bg-white p-6 transition-shadow duration-200 hover:shadow-[0_12px_30px_rgba(16,29,53,0.07)]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#9A792B]">
                          {item.code}
                        </p>

                        <p className="mt-2 text-xs font-medium text-slate-500">
                          {item.roleLabel}
                        </p>
                      </div>

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#F0EBDD] text-[#101D35]">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <div className="mt-7">
                      <h3 className="font-serif text-xl leading-snug text-[#101D35]">
                        {item.title}
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        {item.focus}
                      </p>
                    </div>

                    <div className="my-6 border-t border-slate-100" />

                    <div className="space-y-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A792B]">
                        Academic responsibilities
                      </p>

                      {item.responsibilities.map((resp) => (
                        <div key={resp} className="flex items-start gap-3">
                          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#A78332]" />

                          <p className="text-sm leading-6 text-slate-600">
                            {resp}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-auto border-t border-slate-100 pt-6">
                      <Link
                        to={item.href}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
                      >
                        Explore programme
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="mt-8 border border-slate-200 bg-white px-5 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center bg-[#F5F3EE] text-slate-500">
                <Search className="h-5 w-5" />
              </div>

              <h3 className="mt-5 font-serif text-xl text-[#101D35]">
                No matching disciplines found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try a different search term or change your filter.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
              >
                <X className="h-4 w-4" />
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Academic governance */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
              Academic integrity
            </p>

            <h2 className="mt-3 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
              Teaching, assessment & quality assurance.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              Defined academic responsibilities help maintain consistency,
              fairness and accountability throughout the learning and
              assessment process.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {GOVERNANCE_ROLES.map(({ icon: Icon, role, detail }, index) => (
              <article
                key={role}
                className="border border-slate-200 bg-white p-6 sm:p-7"
              >
                <div className="flex h-12 w-12 items-center justify-center bg-[#F0EBDD] text-[#101D35]">
                  <Icon className="h-5 w-5" />
                </div>

                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A792B]">
                  Responsibility 0{index + 1}
                </p>

                <h3 className="mt-3 font-serif text-xl text-[#101D35]">
                  {role}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-[#F5F3EE]">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-14 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
              Continue exploring
            </p>

            <h2 className="mt-3 font-serif text-2xl leading-tight text-[#101D35] sm:text-3xl">
              Interested in our academic programmes?
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Explore our specialist training tracks or contact the Academy
              for enquiries about academic participation and programme
              information.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              to="/contact"
              className="inline-flex h-12 items-center justify-center gap-2 bg-[#101D35] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1B3154]"
            >
              Contact us
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/programmes"
              className="inline-flex h-12 items-center justify-center border border-[#C9C4B8] px-6 text-sm font-semibold text-[#101D35] transition-colors hover:border-[#101D35] hover:bg-white"
            >
              View programmes
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default FacultyPage
