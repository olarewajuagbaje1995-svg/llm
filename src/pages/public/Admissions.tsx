
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BrainCircuit,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  GraduationCap,
  LockKeyhole,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'

type TrackTab = 'privacy' | 'ai' | 'grc'

const ADMISSION_STEPS = [
  {
    step: '01',
    title: 'Create your account',
    copy: 'Register with your contact details and review the Academy admission information.',
    icon: UserCheck,
  },
  {
    step: '02',
    title: 'Choose your programme',
    copy: 'Select your preferred professional learning track and an available cohort.',
    icon: GraduationCap,
  },
  {
    step: '03',
    title: 'Receive payment details',
    copy: 'Follow the available payment instructions and retain your transaction reference.',
    icon: CreditCard,
  },
  {
    step: '04',
    title: 'Payment verification',
    copy: 'Payment is subject to verification before enrolment and classroom access are confirmed.',
    icon: ShieldCheck,
  },
  {
    step: '05',
    title: 'Begin your cohort',
    copy: 'Access your learning schedule, programme materials and cohort orientation information.',
    icon: FileCheck2,
  },
  {
    step: '06',
    title: 'Demonstrate your learning',
    copy: 'Complete the applicable assessments, portfolio work and final academic review.',
    icon: BadgeCheck,
  },
]

const TRACK_REQUIREMENTS: Record<
  TrackTab,
  {
    code: string
    title: string
    subtitle: string
    href: string
    icon: typeof ShieldCheck
    requirements: string[]
    deliverable: string
    description: string
    focus: string[]
  }
> = {
  privacy: {
    code: 'TRACK 01',
    title: 'Data Protection & Privacy',
    subtitle: 'Privacy, Data Governance & Regulatory Compliance',
    href: '/programmes/data-protection-privacy',
    icon: ShieldCheck,
    description:
      'Develop practical knowledge of privacy governance, organisational compliance and responsible data handling.',
    requirements: [
      'Foundational familiarity with organisational operations, legal compliance or data handling.',
      'Commitment to the programme timetable and applicable practical activities.',
      'Ability to prepare structured reports and documentation in common digital formats.',
    ],
    deliverable:
      'An organisational data protection compliance assessment demonstrating the application of relevant privacy principles and regulatory requirements.',
    focus: [
      'Privacy principles',
      'Regulatory compliance',
      'Data governance',
    ],
  },
  ai: {
    code: 'TRACK 02',
    title: 'AI Governance',
    subtitle: 'Responsible AI, Risk & Compliance',
    href: '/programmes/ai-governance',
    icon: BrainCircuit,
    description:
      'Understand how to evaluate AI systems, manage emerging risks and establish responsible governance frameworks.',
    requirements: [
      'Working understanding of digital products, analytics, policy oversight or procurement.',
      'Interest in model risk, human oversight and responsible AI practices.',
      'Willingness to complete the programme learning activities and assessments.',
    ],
    deliverable:
      'An AI governance framework and risk-management plan demonstrating responsible AI oversight and practical governance knowledge.',
    focus: [
      'AI accountability',
      'Model risk',
      'Responsible AI',
    ],
  },
  grc: {
    code: 'TRACK 03',
    title: 'Cybersecurity & GRC',
    subtitle: 'Information Security, Risk & Controls',
    href: '/programmes/cybersecurity-grc',
    icon: LockKeyhole,
    description:
      'Build practical knowledge in information security, risk assessment, governance and organisational controls.',
    requirements: [
      'Baseline exposure to IT systems, audit processes, risk management or security operations is helpful.',
      'Willingness to document evidence and complete practical learning activities.',
      'Commitment to the applicable assessment and final project requirements.',
    ],
    deliverable:
      'An information security gap assessment, risk register and GRC implementation roadmap.',
    focus: [
      'Information security',
      'Risk management',
      'Control assurance',
    ],
  },
}

const PAYMENT_STATES = [
  {
    status: 'Initiated / Pending',
    action: 'Payment details have been provided. Settlement is awaiting verification.',
    icon: CreditCard,
  },
  {
    status: 'Successful',
    action: 'Payment has been verified and the applicable enrolment process can proceed.',
    icon: BadgeCheck,
  },
  {
    status: 'Failed / Cancelled',
    action: 'The payment has not been confirmed. Follow the available payment guidance before retrying.',
    icon: LockKeyhole,
  },
  {
    status: 'Under Review / Refunded',
    action: 'The transaction is subject to the applicable reconciliation and refund procedures.',
    icon: FileCheck2,
  },
]

const TRACK_TABS: { key: TrackTab; label: string }[] = [
  { key: 'privacy', label: 'Data Protection & Privacy' },
  { key: 'ai', label: 'AI Governance' },
  { key: 'grc', label: 'Cybersecurity & GRC' },
]

const HERO_TRACKS = [
  {
    number: '01',
    title: 'Data Protection & Privacy',
    detail: 'Privacy and data governance',
    icon: ShieldCheck,
  },
  {
    number: '02',
    title: 'AI Governance',
    detail: 'Responsible AI and risk',
    icon: BrainCircuit,
  },
  {
    number: '03',
    title: 'Cybersecurity & GRC',
    detail: 'Information security and controls',
    icon: LockKeyhole,
  },
]

export function AdmissionsPage() {
  const [selectedTrack, setSelectedTrack] = useState<TrackTab>('privacy')

  const activeTrack = TRACK_REQUIREMENTS[selectedTrack]
  const ActiveIcon = activeTrack.icon

  return (
    <main className="overflow-x-clip bg-white text-[#152238]">
      <SEO
        title="Admissions | IDPPAG Academy"
        description="Explore IDPPAG Academy admissions, programme entry expectations, cohort enrolment and payment verification."
      />

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[#F5F3EE]">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-28 h-[440px] w-[440px] rounded-full border border-[#C6A34A]/20"
        />
        <div
          aria-hidden="true"
          className="absolute -right-10 -top-14 h-[320px] w-[320px] rounded-full border border-[#C6A34A]/20"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 right-0 hidden h-full w-[42%] bg-[#EAE5D9] lg:block"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:px-10 lg:py-24">
          {/* HERO CONTENT */}
          <div className="relative z-10 max-w-2xl">
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#C6A34A]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A6A22]">
                Admissions & cohort enrolment
              </span>
            </div>

            <h1 className="font-serif text-[2.65rem] font-medium leading-[1.12] tracking-[-0.045em] text-[#101D35] sm:text-5xl lg:text-[4.15rem]">
              Begin your journey towards a
              <span className="text-[#A78332]">
                {' '}more trusted digital future.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Take the next step in your professional development. Explore
              our learning tracks, understand the entry expectations and
              prepare to join an IDPPAG Academy cohort.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-md bg-[#101D35] px-7 text-sm font-semibold text-white transition hover:bg-[#263750] focus:outline-none focus:ring-2 focus:ring-[#C6A34A] focus:ring-offset-2"
              >
                Create student account
                <ArrowUpRight className="h-4 w-4 text-[#E1C779] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>

              <Link
                to="/login"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-[#101D35]/20 bg-white/70 px-7 text-sm font-semibold text-[#101D35] transition hover:border-[#C6A34A] hover:bg-white"
              >
                Student login
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 border-t border-[#101D35]/10 pt-6">
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-600 sm:text-sm">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#A78332]" />
                  Clear admission pathway
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#A78332]" />
                  Professional learning tracks
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#A78332]" />
                  Structured assessment
                </span>
              </div>
            </div>
          </div>

          {/* HERO PROGRAMME OVERVIEW */}
          <div className="relative z-10 mx-auto w-full max-w-[490px] lg:ml-auto">
            <div className="border border-[#101D35]/10 bg-white p-6 shadow-[0_18px_55px_rgba(16,29,53,0.08)] sm:p-8">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
                    IDPPAG Academy
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-[#101D35] sm:text-[1.8rem]">
                    Your learning pathway
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Choose an area of professional development.
                  </p>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#101D35] text-[#E1C779]">
                  <GraduationCap className="h-5 w-5" strokeWidth={1.6} />
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {HERO_TRACKS.map((track) => {
                  const Icon = track.icon

                  return (
                    <div
                      key={track.number}
                      className="flex items-center gap-4 border border-slate-200 bg-[#F7F8FA] p-4 transition hover:border-[#C6A34A]/60 hover:bg-[#F5F3EE]"
                    >
                      <span className="text-xs font-bold tracking-wide text-[#A78332]">
                        {track.number}
                      </span>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-[#101D35]">
                          {track.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {track.detail}
                        </p>
                      </div>

                      <Icon
                        className="h-5 w-5 shrink-0 text-[#A78332]"
                        strokeWidth={1.6}
                      />
                    </div>
                  )
                })}
              </div>

              <div className="mt-7 border-t border-slate-200 pt-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9A792B]">
                  How to get started
                </p>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  {[
                    { number: '01', label: 'Discover' },
                    { number: '02', label: 'Apply' },
                    { number: '03', label: 'Progress' },
                  ].map((step, index) => (
                    <div key={step.number} className="relative">
                      <div className="flex h-8 w-8 items-center justify-center border border-[#C6A34A]/50 text-xs font-semibold text-[#8A6A22]">
                        {step.number}
                      </div>

                      <p className="mt-2 text-xs font-semibold text-[#101D35]">
                        {step.label}
                      </p>

                      {index !== 2 && (
                        <span className="absolute left-9 top-4 h-px w-[calc(100%-2.5rem)] bg-slate-200" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex items-center gap-3 border-t border-slate-200 pt-5">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#A78332]" />
                <p className="text-xs leading-6 text-slate-500">
                  Explore programme requirements before starting your application.
                </p>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="absolute -bottom-3 -right-3 -z-10 h-24 w-24 border-b-2 border-r-2 border-[#C6A34A]/60"
            />
          </div>
        </div>
      </section>

      {/* ADMISSIONS POSITIONING */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-0 px-5 sm:px-8 md:grid-cols-3 lg:px-10">
          {[
            {
              title: '01 / Discover',
              detail: 'Choose your professional learning track',
            },
            {
              title: '02 / Apply',
              detail: 'Create an account and complete admission steps',
            },
            {
              title: '03 / Progress',
              detail: 'Join your cohort and begin learning',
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
              <p className="mt-2 text-sm font-semibold leading-6 text-[#101D35]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ADMISSION PROCESS */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              The admission journey
            </p>

            <h2 className="mt-5 font-serif text-3xl leading-tight tracking-tight text-[#101D35] sm:text-4xl lg:text-[2.8rem]">
              A clear pathway from application to learning.
            </h2>

            <p className="mt-5 text-sm leading-8 text-slate-600 sm:text-base">
              Our admission process is designed to help prospective students
              understand each stage, from account creation and programme
              selection to enrolment and academic progression.
            </p>

            <Link
              to="/faqs"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#101D35] transition hover:text-[#9A792B]"
            >
              Read admission FAQs
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {ADMISSION_STEPS.map((item) => {
              const Icon = item.icon

              return (
                <article
                  key={item.step}
                  className="grid grid-cols-[42px_1fr] items-start gap-4 py-6 sm:grid-cols-[52px_1fr] sm:gap-6"
                >
                  <span className="pt-1 text-sm font-semibold text-[#A78332]">
                    {item.step}
                  </span>

                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-base font-semibold text-[#101D35] sm:text-lg">
                        {item.title}
                      </h3>

                      <Icon
                        className="h-5 w-5 shrink-0 text-[#A78332]"
                        strokeWidth={1.6}
                      />
                    </div>

                    <p className="mt-2 max-w-xl text-sm leading-7 text-slate-600">
                      {item.copy}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* PROGRAMME REQUIREMENTS */}
      <section className="bg-[#F7F8FA] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Programme eligibility
            </p>

            <h2 className="mt-4 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
              Find the learning track that aligns with your direction.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              Each programme focuses on a distinct area of digital trust.
              Explore the learning expectations and professional outcomes
              before making your selection.
            </p>
          </div>

          {/* TRACK SELECTOR */}
          <div className="mt-10 border-b border-slate-300">
            <div
              className="flex flex-col gap-0 sm:flex-row"
              role="tablist"
              aria-label="Programme entry requirements"
            >
              {TRACK_TABS.map((tab) => {
                const isActive = selectedTrack === tab.key

                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    id={`track-tab-${tab.key}`}
                    aria-selected={isActive}
                    aria-controls="track-panel"
                    onClick={() => setSelectedTrack(tab.key)}
                    className={`relative min-h-14 px-4 py-4 text-left text-sm font-semibold transition-colors sm:flex-1 sm:text-center ${
                      isActive
                        ? 'text-[#101D35]'
                        : 'text-slate-500 hover:text-[#101D35]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {tab.label}
                      {isActive && (
                        <CheckCircle2 className="h-4 w-4 text-[#A78332]" />
                      )}
                    </span>

                    {isActive && (
                      <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[#C6A34A]" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* SELECTED TRACK */}
          <div
            id="track-panel"
            role="tabpanel"
            aria-labelledby={`track-tab-${selectedTrack}`}
            className="mt-8 grid overflow-hidden border border-slate-200 bg-white lg:grid-cols-[1.15fr_0.85fr]"
          >
            <div className="p-6 sm:p-9 lg:p-10">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#101D35] text-[#E1C779]">
                  <ActiveIcon className="h-6 w-6" strokeWidth={1.6} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#9A792B]">
                    {activeTrack.code}
                  </p>

                  <h3 className="mt-2 font-serif text-2xl leading-tight text-[#101D35] sm:text-3xl">
                    {activeTrack.title}
                  </h3>

                  <p className="mt-2 text-sm font-semibold text-[#8A6A22]">
                    {activeTrack.subtitle}
                  </p>
                </div>
              </div>

              <p className="mt-7 max-w-2xl text-sm leading-8 text-slate-600 sm:text-base">
                {activeTrack.description}
              </p>

              <div className="mt-8">
                <h4 className="text-sm font-bold text-[#101D35]">
                  Learning expectations
                </h4>

                <ul className="mt-5 space-y-4">
                  {activeTrack.requirements.map((requirement) => (
                    <li key={requirement} className="flex items-start gap-3">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#A78332]" />

                      <span className="text-sm leading-7 text-slate-600">
                        {requirement}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-9 flex flex-col gap-3 border-t border-slate-200 pt-7 sm:flex-row">
                <Link
                  to={activeTrack.href}
                  className="inline-flex min-h-12 items-center justify-center gap-2 border border-[#101D35]/20 px-5 text-sm font-semibold text-[#101D35] transition hover:border-[#C6A34A] hover:bg-[#F7F8FA]"
                >
                  View programme syllabus
                  <ArrowUpRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/register"
                  className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#101D35] px-5 text-sm font-semibold text-white transition hover:bg-[#263750]"
                >
                  Start application
                  <ArrowRight className="h-4 w-4 text-[#E1C779]" />
                </Link>
              </div>
            </div>

            {/* OUTCOME PANEL */}
            <div className="flex flex-col border-t border-slate-200 bg-[#F5F3EE] p-6 sm:p-9 lg:border-l lg:border-t-0 lg:p-10">
              <div className="flex h-11 w-11 items-center justify-center bg-white text-[#A78332]">
                <FileCheck2 className="h-5 w-5" />
              </div>

              <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.17em] text-[#9A792B]">
                Professional outcome
              </p>

              <h3 className="mt-3 font-serif text-2xl leading-tight text-[#101D35]">
                Applied knowledge and project work.
              </h3>

              <p className="mt-5 text-sm leading-7 text-slate-600">
                {activeTrack.deliverable}
              </p>

              <div className="mt-8 border-t border-[#101D35]/10 pt-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9A792B]">
                  Areas of focus
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {activeTrack.focus.map((item) => (
                    <span
                      key={item}
                      className="border border-[#101D35]/10 bg-white px-3 py-2 text-xs font-medium text-[#536174]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-auto flex items-start gap-3 border-t border-[#101D35]/10 pt-6">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#A78332]" />

                <p className="text-xs leading-6 text-slate-600">
                  Programme completion and certification are subject to
                  the applicable academic requirements and required review.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PAYMENT GOVERNANCE */}
      <section className="bg-[#101D35] py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E1C779]">
                Secure enrolment
              </p>

              <h2 className="mt-5 font-serif text-3xl leading-tight sm:text-4xl">
                Payment verification and access control.
              </h2>

              <p className="mt-6 text-sm leading-8 text-slate-300 sm:text-base">
                Payment confirmation and enrolment should be handled through
                verified records. A browser notification alone is not
                sufficient to establish successful payment or grant
                classroom access.
              </p>

              <Link
                to="/refund-policy"
                className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#E1C779] transition hover:text-white"
              >
                Read the refund policy
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {PAYMENT_STATES.map((item, index) => {
                const Icon = item.icon

                return (
                  <article
                    key={item.status}
                    className="grid grid-cols-[42px_1fr] gap-4 py-6 sm:grid-cols-[52px_1fr] sm:gap-6"
                  >
                    <span className="flex h-10 w-10 items-center justify-center bg-white/10 text-[#E1C779]">
                      <Icon className="h-5 w-5" />
                    </span>

                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-base font-semibold text-white">
                          {item.status}
                        </h3>

                        <span className="text-xs font-semibold text-[#E1C779]">
                          0{index + 1}
                        </span>
                      </div>

                      <p className="mt-2 max-w-lg text-sm leading-7 text-slate-300">
                        {item.action}
                      </p>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>

          <div className="mt-10 flex items-start gap-3 border-t border-white/10 pt-6">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#E1C779]" />

            <p className="max-w-3xl text-xs leading-6 text-slate-300">
              Enrolment status and classroom access should be controlled by
              verified payment and enrolment records, with appropriate
              reconciliation procedures.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#F5F3EE]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-9 px-5 py-16 sm:px-8 sm:py-20 lg:flex-row lg:items-center lg:px-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Your next step
            </p>

            <h2 className="mt-5 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
              Ready to begin your professional learning journey?
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              Explore the available programmes, create your student account
              and take the first step towards developing your professional
              capabilities.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#101D35] px-7 text-sm font-semibold text-white transition hover:bg-[#263750]"
            >
              Begin your application
              <ArrowUpRight className="h-4 w-4 text-[#E1C779]" />
            </Link>

            <Link
              to="/programmes"
              className="inline-flex min-h-12 items-center justify-center gap-2 border border-[#101D35]/20 bg-white/60 px-7 text-sm font-semibold text-[#101D35] transition hover:border-[#C6A34A] hover:bg-white"
            >
              Explore programmes
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default AdmissionsPage
