
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  FolderKanban,
  GraduationCap,
  ShieldCheck,
  Users,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'

type PathwayFilter = 'all' | 'privacy' | 'ai' | 'grc'

const CAREER_PATHWAYS = [
  {
    id: 'privacy-roles',
    track: 'privacy' as const,
    code: 'NDPA / UK GDPR',
    title: 'Privacy & Data Protection Roles',
    roles: [
      'Data Protection Officer (DPO)',
      'Privacy Analyst',
      'Regulatory Counsel Support',
      'DSAR Operations Lead',
    ],
    portfolioFocus:
      'DPIAs, lawful basis matrices, cross-border transfer assessments and breach playbooks.',
    icon: ShieldCheck,
  },
  {
    id: 'ai-roles',
    track: 'ai' as const,
    code: 'AI GOVERNANCE',
    title: 'AI Risk & Assurance Roles',
    roles: [
      'AI Governance Specialist',
      'Model Risk Analyst',
      'Responsible AI Consultant',
      'Policy & Ethics Reviewer',
    ],
    portfolioFocus:
      'AI risk registers, vendor due diligence checklists, oversight workflows and audit memos.',
    icon: Briefcase,
  },
  {
    id: 'grc-roles',
    track: 'grc' as const,
    code: 'CYBER & GRC',
    title: 'Cybersecurity & GRC Roles',
    roles: [
      'GRC Analyst',
      'Information Security Officer',
      'Control Testing Associate',
      'Audit Readiness Coordinator',
    ],
    portfolioFocus:
      'Control gap assessments, risk treatment roadmaps, evidence logs and executive briefings.',
    icon: FolderKanban,
  },
]

const PILLARS = [
  {
    icon: FolderKanban,
    number: '01',
    title: 'Assessed Portfolio Readiness',
    copy:
      'Transform completed scenario assessments and approved projects into structured professional evidence, with guidance on protecting confidential information.',
  },
  {
    icon: BadgeCheck,
    number: '02',
    title: 'Verifiable Credentials',
    copy:
      'Support your professional profile with digital badges and QR-verifiable certificates that allow employers to confirm credential authenticity.',
  },
  {
    icon: Users,
    number: '03',
    title: 'Career & Advisory Alignment',
    copy:
      'Prepare for professional interviews, consulting opportunities and institutional compliance responsibilities with evidence of applied competence.',
  },
]

const READINESS_STEPS = [
  {
    step: '01',
    title: 'Review and redact your work',
    copy:
      'Remove confidential client information, personal identifiers and internal keys before sharing portfolio materials.',
  },
  {
    step: '02',
    title: 'Connect work to professional standards',
    copy:
      'Map your scenario memos and final project to relevant privacy, AI governance, cybersecurity and GRC objectives.',
  },
  {
    step: '03',
    title: 'Provide verification evidence',
    copy:
      'Include your public certificate verification link or credential serial number so employers can confirm authenticity.',
  },
]

const FILTERS: { id: PathwayFilter; label: string }[] = [
  { id: 'all', label: 'All pathways' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'ai', label: 'AI Governance' },
  { id: 'grc', label: 'Cybersecurity & GRC' },
]

const linkStyle =
  'inline-flex items-center justify-center gap-2 border border-[#101D35] px-5 py-3 text-sm font-semibold text-[#101D35] transition-colors hover:bg-[#101D35] hover:text-white'

const primaryLinkStyle =
  'inline-flex items-center justify-center gap-2 bg-[#101D35] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#263750]'

export function CareerCentrePage() {
  const [filter, setFilter] = useState<PathwayFilter>('all')

  const visiblePathways = useMemo(() => {
    if (filter === 'all') return CAREER_PATHWAYS

    return CAREER_PATHWAYS.filter((pathway) => pathway.track === filter)
  }, [filter])

  return (
    <main className="overflow-x-clip bg-white text-[#152238]">
      <SEO
        title="Career Centre | IDPPAG Academy"
        description="Career support, professional portfolios and graduate development resources at IDPPAG Academy."
      />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#F5F3EE]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 h-[480px] w-[480px] rounded-full bg-[#EAE5D9] opacity-70"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-12 lg:px-10 lg:py-24">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Career Centre / Graduate Development
            </p>

            <h1 className="mt-5 max-w-3xl font-serif text-4xl leading-[1.12] text-[#101D35] sm:text-5xl lg:text-6xl">
              Turn assessed work into{' '}
              <span className="text-[#A78332]">career credibility.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
              Build professional confidence through applied assessments,
              structured portfolios and verifiable credentials. Explore the
              career pathways connected to your learning.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/programmes" className={primaryLinkStyle}>
                Explore programmes
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link to="/verify-certificate" className={linkStyle}>
                Verify a credential
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* HERO SUPPORTING PANEL */}
          <div className="lg:col-span-5">
            <div className="relative border border-[#DDD6C8] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#9A792B]">
                    Professional standard
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-[#101D35]">
                    Evidence of competence
                  </h2>
                </div>

                <div className="flex h-12 w-12 items-center justify-center bg-[#101D35] text-[#DCC47F]">
                  <Briefcase className="h-5 w-5" />
                </div>
              </div>

              <p className="mt-6 text-sm leading-7 text-slate-600">
                Demonstrate your knowledge through documented judgement,
                practical assessments and reviewed professional projects.
              </p>

              <div className="mt-7 grid grid-cols-2 gap-4">
                <div className="border border-[#E8E4DC] bg-[#F8F7F3] p-4">
                  <span className="block font-serif text-3xl text-[#101D35]">
                    70%
                  </span>
                  <span className="mt-2 block text-xs leading-5 text-slate-500">
                    Default assessment pass benchmark
                  </span>
                </div>

                <div className="border border-[#E8E4DC] bg-[#F8F7F3] p-4">
                  <span className="block font-serif text-2xl text-[#101D35]">
                    QR / ID
                  </span>
                  <span className="mt-2 block text-xs leading-5 text-slate-500">
                    Credential verification
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-[#E8E4DC] pt-5">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#A78332]" />
                <span className="text-sm text-slate-600">
                  Assessment-backed professional development
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROFESSIONAL CREDIBILITY PILLARS */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A792B]">
            Our approach
          </p>

          <h2 className="mt-4 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
            Professional credibility built on evidence
          </h2>

          <p className="mt-5 text-base leading-8 text-slate-600">
            Our career development approach connects what you learn with what
            you can demonstrate in professional settings.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, number, title, copy }) => (
            <article
              key={title}
              className="flex h-full flex-col border border-[#E5E7EB] bg-white p-6 transition-colors hover:border-[#C6A34A] sm:p-7"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center bg-[#F5F3EE] text-[#A78332]">
                  <Icon className="h-5 w-5" />
                </div>

                <span className="font-mono text-sm text-slate-400">
                  {number}
                </span>
              </div>

              <h3 className="mt-7 font-serif text-xl leading-snug text-[#101D35]">
                {title}
              </h3>

              <p className="mt-4 flex-1 text-sm leading-7 text-slate-600">
                {copy}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* CAREER PATHWAYS */}
      <section className="bg-[#F7F8FA]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A792B]">
              Career opportunities
            </p>

            <h2 className="mt-4 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
              Explore pathways by discipline
            </h2>

            <p className="mt-5 text-base leading-8 text-slate-600">
              Explore professional roles and the practical portfolio evidence
              relevant to each area of specialisation.
            </p>
          </div>

          {/* FILTER */}
          <div className="mt-10 border border-[#E1E5EA] bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="font-serif text-xl text-[#101D35]">
                  Browse career pathways
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Select a discipline to filter the opportunities.
                </p>
              </div>

              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Filter career pathways"
              >
                {FILTERS.map((tab) => {
                  const active = filter === tab.id

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(tab.id)}
                      className={`min-h-10 border px-4 py-2 text-sm font-medium transition-colors ${
                        active
                          ? 'border-[#101D35] bg-[#101D35] text-white'
                          : 'border-[#E1E5EA] bg-white text-slate-600 hover:border-[#C6A34A] hover:text-[#101D35]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* PATHWAY CARDS */}
          <div className="mt-7 grid gap-5 lg:grid-cols-3">
            {visiblePathways.map((item) => {
              const Icon = item.icon

              return (
                <article
                  key={item.id}
                  className="flex h-full flex-col border border-[#E1E5EA] border-t-[3px] border-t-[#C6A34A] bg-white p-6 sm:p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="bg-[#F5F3EE] px-3 py-2 font-mono text-[11px] font-semibold tracking-wide text-[#806321]">
                      {item.code}
                    </span>

                    <div className="flex h-10 w-10 items-center justify-center bg-[#F5F3EE] text-[#101D35]">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <h3 className="mt-6 font-serif text-2xl leading-snug text-[#101D35]">
                    {item.title}
                  </h3>

                  <div className="mt-7">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9A792B]">
                      Potential professional roles
                    </p>

                    <ul className="mt-4 space-y-3">
                      {item.roles.map((role) => (
                        <li key={role} className="flex items-start gap-3">
                          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#A78332]" />
                          <span className="text-sm leading-6 text-slate-600">
                            {role}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-auto pt-8">
                    <div className="border border-[#E9E2D2] bg-[#F9F7F1] p-5">
                      <div className="flex items-center gap-2">
                        <FolderKanban className="h-4 w-4 text-[#A78332]" />
                        <span className="text-[11px] font-bold uppercase tracking-[0.13em] text-[#806321]">
                          Portfolio evidence
                        </span>
                      </div>

                      <p className="mt-3 text-sm leading-7 text-[#263750]">
                        {item.portfolioFocus}
                      </p>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          {visiblePathways.length === 0 && (
            <div className="mt-7 border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm text-slate-500">
                No career pathways found for this selection.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* PORTFOLIO READINESS */}
      <section className="px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="bg-[#101D35] px-6 py-10 sm:px-9 lg:px-12 lg:py-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mx-auto max-w-7xl">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.17em] text-[#DCC47F]">
                <ShieldCheck className="h-4 w-4" />
                Professional portfolio guidance
              </p>

              <h2 className="mt-5 max-w-2xl font-serif text-3xl leading-tight text-white sm:text-4xl">
                Preparing your portfolio for employers
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                Present your professional work clearly, responsibly and with
                evidence that can be independently verified.
              </p>
            </div>

            <Link
              to="/login"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#DCC47F] transition-colors hover:text-white"
            >
              Open Student Portal
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3 mx-auto max-w-7xl">
            {READINESS_STEPS.map((item) => (
              <article
                key={item.step}
                className="border border-white/15 bg-white/[0.04] p-6"
              >
                <span className="font-mono text-xs font-semibold tracking-wider text-[#DCC47F]">
                  STEP {item.step}
                </span>

                <h3 className="mt-5 font-serif text-xl leading-snug text-white">
                  {item.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-slate-300">
                  {item.copy}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-6 border-t border-white/15 pt-7 lg:flex-row lg:items-center lg:justify-between mx-auto max-w-7xl">
            <div className="flex items-start gap-3">
              <Building2 className="mt-1 h-5 w-5 shrink-0 text-[#DCC47F]" />

              <div>
                <p className="text-sm font-semibold text-white">
                  Institutional partnerships and talent enquiries
                </p>

                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                  Connect with IDPPAG Academy about professional development
                  and institutional collaboration.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 bg-[#C6A34A] px-5 py-3 text-sm font-semibold text-[#101D35] transition-colors hover:bg-[#DCC47F]"
              >
                <Building2 className="h-4 w-4" />
                Contact partnerships
              </Link>

              <Link
                to="/resources"
                className="inline-flex items-center justify-center gap-2 border border-white/30 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                <FileText className="h-4 w-4" />
                Browse resources
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#F5F3EE]">
        <div className="mx-auto max-w-7xl px-5 py-16 text-center sm:px-8 sm:py-20 lg:px-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#101D35] text-[#DCC47F]">
            <GraduationCap className="h-7 w-7" />
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-[#9A792B]">
            Your next professional step
          </p>

          <h2 className="mx-auto mt-4 max-w-2xl font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
            Build the competence your career needs.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
            Explore our specialist programmes and take the next step towards
            developing practical, demonstrable professional skills.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/programmes" className={primaryLinkStyle}>
              Explore programmes
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center justify-center border border-[#101D35] px-5 py-3 text-sm font-semibold text-[#101D35] transition-colors hover:bg-white"
            >
              Speak with our team
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default CareerCentrePage
