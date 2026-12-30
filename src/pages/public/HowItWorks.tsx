
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileCheck2,
  FolderKanban,
  GraduationCap,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'

const JOURNEY_STEPS = [
  {
    number: '01',
    eyebrow: 'PROGRAMME SELECTION',
    title: 'Choose your programme',
    description:
      'Explore the available learning pathways, review their curriculum and entry requirements, and identify the programme that aligns with your professional goals.',
    linkLabel: 'Browse programmes',
    link: '/programmes',
    icon: Compass,
  },
  {
    number: '02',
    eyebrow: 'APPLICATION & ENROLMENT',
    title: 'Apply and enrol',
    description:
      'Create your student account, submit an application for an available cohort and complete the applicable enrolment requirements.',
    linkLabel: 'Admissions information',
    link: '/admissions',
    icon: UserCheck,
  },
  {
    number: '03',
    eyebrow: 'STRUCTURED LEARNING',
    title: 'Learn through the cohort',
    description:
      'Work through organised modules, lessons and guided activities. The 30-day cohort challenge provides a defined structure for learning and practical engagement.',
    linkLabel: 'Explore the FAQs',
    link: '/faqs',
    icon: CalendarDays,
  },
  {
    number: '04',
    eyebrow: 'PRACTICAL ASSESSMENT',
    title: 'Apply your knowledge',
    description:
      'Engage with practical scenarios and submit your work for evaluation against the applicable assessment criteria. Build evidence of your learning through completed assignments.',
    linkLabel: 'Explore learning resources',
    link: '/resources',
    icon: ClipboardCheck,
  },
  {
    number: '05',
    eyebrow: 'FINAL REVIEW & RECOGNITION',
    title: 'Demonstrate your capability',
    description:
      'Complete your final project and the required academic checks. Eligible candidates progress through the applicable review and approval process for certification.',
    linkLabel: 'Certificate verification',
    link: '/verify-certificate',
    icon: Award,
  },
]

const LEARNING_PILLARS = [
  {
    number: '01',
    icon: BookOpenCheck,
    title: 'Structured learning',
    description:
      'Organised programmes, modules and lessons with defined learning objectives and a clear progression pathway.',
  },
  {
    number: '02',
    icon: FolderKanban,
    title: 'Practical development',
    description:
      'Scenario-based activities and project work connect academic knowledge with realistic professional challenges.',
  },
  {
    number: '03',
    icon: FileCheck2,
    title: 'Transparent assessment',
    description:
      'Student work is considered against applicable assessment criteria and established academic requirements.',
  },
  {
    number: '04',
    icon: BadgeCheck,
    title: 'Academic recognition',
    description:
      'Final project review and required academic approvals form part of the pathway towards eligible certification.',
  },
]

const LEARNING_OUTCOMES = [
  {
    title: 'Professional knowledge',
    description:
      'Understand the principles, frameworks and responsibilities shaping the digital environment.',
  },
  {
    title: 'Practical application',
    description:
      'Connect what you learn to realistic scenarios, assignments and professional project work.',
  },
  {
    title: 'Professional judgement',
    description:
      'Develop the ability to assess challenges, consider responsibilities and make informed decisions.',
  },
]

export function HowItWorksPage() {
  return (
    <main className="overflow-x-clip bg-white text-[#152238]">
      <SEO
        title="How It Works | IDPPAG Academy"
        description="Discover how IDPPAG Academy programmes work, from programme selection and enrolment to structured learning, practical assessments and certification."
      />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#F5F3EE]">
        <div className="absolute right-0 top-0 hidden h-full w-[36%] bg-[#EAE5D9] lg:block" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-10 lg:py-24">
          <div className="relative z-10">
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#C6A34A]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A6A22]">
                Learning Model & Academic Approach
              </span>
            </div>

            <h1 className="max-w-2xl font-serif text-[2.65rem] font-medium leading-[1.12] tracking-[-0.045em] text-[#101D35] sm:text-5xl lg:text-[4.1rem]">
              A learning journey built around
              <span className="text-[#A78332]"> knowledge and practice.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Discover how IDPPAG Academy connects structured learning,
              practical assessment and professional development into a
              progressive academic experience.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/programmes"
                className="group inline-flex h-13 items-center justify-center gap-3 rounded-md bg-[#101D35] px-7 text-sm font-semibold text-white transition hover:bg-[#263750] focus:outline-none focus:ring-2 focus:ring-[#C6A34A] focus:ring-offset-2"
              >
                Explore programmes
                <ArrowUpRight className="h-4 w-4 text-[#E1C779] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>

              <Link
                to="/admissions"
                className="inline-flex h-13 items-center justify-center gap-2 rounded-md border border-[#101D35]/20 bg-white/60 px-7 text-sm font-semibold text-[#101D35] transition hover:border-[#C6A34A] hover:bg-white"
              >
                Admissions information
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 border-t border-[#101D35]/10 pt-6">
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-600 sm:text-sm">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#A78332]" />
                  Guided learning
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#A78332]" />
                  Practical assessment
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#A78332]" />
                  Academic review
                </span>
              </div>
            </div>
          </div>

          {/* JOURNEY OVERVIEW PANEL */}
          <div className="relative z-10">
            <div className="border border-[#101D35]/10 bg-white p-6 shadow-[0_20px_60px_rgba(16,29,53,0.09)] sm:p-8">
              <div className="flex items-center justify-between border-b border-slate-200 pb-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9A792B]">
                    The academic pathway
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-[#101D35]">
                    Five stages of progression
                  </h2>
                </div>

                <div className="flex h-11 w-11 items-center justify-center bg-[#101D35] text-[#E1C779]">
                  <GraduationCap className="h-5 w-5" />
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {JOURNEY_STEPS.map((step) => {
                  const Icon = step.icon

                  return (
                    <div
                      key={step.number}
                      className="flex items-center gap-4 py-4"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#F5F3EE] text-xs font-bold text-[#8A6A22]">
                        {step.number}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#101D35]">
                          {step.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {step.eyebrow}
                        </p>
                      </div>

                      <Icon className="h-4 w-4 shrink-0 text-[#A78332]" />
                    </div>
                  )
                })}
              </div>

              <div className="mt-5 border-t border-slate-200 pt-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#A78332]" />
                  <p className="text-xs leading-6 text-slate-600">
                    Progression is guided by programme requirements and
                    applicable academic assessment criteria.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <MockIndicator message="Preview mode — this page explains the learning pathway and does not display live student progress." />
            </div>
          </div>
        </div>
      </section>

      {/* INSTITUTIONAL POSITIONING STRIP */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-0 px-5 sm:px-8 md:grid-cols-3 lg:px-10">
          {[
            {
              title: 'The starting point',
              detail: 'Programme selection and enrolment',
            },
            {
              title: 'The learning experience',
              detail: 'Guided study and practical application',
            },
            {
              title: 'The intended outcome',
              detail: 'Demonstrated academic capability',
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

      {/* LEARNING JOURNEY */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-20">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Your learning journey
            </p>

            <h2 className="mt-5 font-serif text-3xl leading-tight tracking-tight text-[#101D35] sm:text-4xl lg:text-[2.8rem]">
              Five stages from your first application to final review.
            </h2>

            <p className="mt-6 text-base leading-8 text-slate-600">
              Each stage has a distinct purpose. Together, they provide a
              structured pathway for building knowledge, applying what you
              learn and demonstrating your professional capability.
            </p>

            <Link
              to="/admissions"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#101D35] transition hover:text-[#9A792B]"
            >
              Understand admissions
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="border-y border-slate-200">
            {JOURNEY_STEPS.map((step) => {
              const Icon = step.icon

              return (
                <article
                  key={step.number}
                  className="group grid gap-4 border-b border-slate-200 py-7 last:border-b-0 sm:grid-cols-[48px_1fr] sm:gap-5"
                >
                  <div className="flex items-start">
                    <span className="flex h-10 w-10 items-center justify-center bg-[#F5F3EE] text-xs font-bold text-[#8A6A22]">
                      {step.number}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A792B]">
                        {step.eyebrow}
                      </p>

                      <Icon className="h-5 w-5 text-[#A78332]" strokeWidth={1.6} />
                    </div>

                    <h3 className="mt-2 font-serif text-xl leading-snug text-[#101D35] sm:text-2xl">
                      {step.title}
                    </h3>

                    <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                      {step.description}
                    </p>

                    <Link
                      to={step.link}
                      className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#101D35] transition hover:text-[#9A792B]"
                    >
                      {step.linkLabel}
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* LEARNING APPROACH */}
      <section className="bg-[#F5F3EE] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-16">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
                Our academic approach
              </p>

              <h2 className="mt-5 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl lg:text-[2.8rem]">
                The principles behind the learning experience.
              </h2>
            </div>

            <p className="max-w-xl text-sm leading-8 text-slate-600 sm:text-base">
              The Academy's learning model brings together curriculum,
              practical work, assessment and academic review. These principles
              shape the intended experience across its professional
              programmes.
            </p>
          </div>

          <div className="mt-12 grid gap-0 border-y border-[#101D35]/15 sm:grid-cols-2 lg:grid-cols-4">
            {LEARNING_PILLARS.map((pillar, index) => {
              const Icon = pillar.icon

              return (
                <article
                  key={pillar.number}
                  className={`px-5 py-8 sm:px-6 ${
                    index !== 0
                      ? 'border-t border-[#101D35]/15 sm:border-l sm:border-t-0'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-[0.16em] text-[#9A792B]">
                      {pillar.number}
                    </span>

                    <Icon
                      className="h-5 w-5 text-[#A78332]"
                      strokeWidth={1.6}
                    />
                  </div>

                  <h3 className="mt-7 text-lg font-semibold text-[#101D35]">
                    {pillar.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {pillar.description}
                  </p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* WHAT STUDENTS DEVELOP */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Beyond the classroom
            </p>

            <h2 className="mt-5 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
              Develop more than subject knowledge.
            </h2>

            <p className="mt-6 text-sm leading-8 text-slate-600 sm:text-base">
              Professional development involves understanding concepts,
              applying them to real situations and developing the judgement
              to approach complex responsibilities.
            </p>

            <Link
              to="/resources"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#101D35] transition hover:text-[#9A792B]"
            >
              Explore learning resources
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {LEARNING_OUTCOMES.map((outcome, index) => (
              <article
                key={outcome.title}
                className="grid gap-3 py-6 sm:grid-cols-[48px_1fr] sm:gap-5"
              >
                <span className="text-xs font-bold tracking-[0.16em] text-[#A78332]">
                  0{index + 1}
                </span>

                <div>
                  <h3 className="text-lg font-semibold text-[#101D35]">
                    {outcome.title}
                  </h3>

                  <p className="mt-2 max-w-xl text-sm leading-7 text-slate-600">
                    {outcome.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ASSESSMENT & CERTIFICATION */}
      <section className="bg-[#F7F8FA] py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:gap-20 lg:px-10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Assessment & recognition
            </p>

            <h2 className="mt-5 max-w-xl font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl lg:text-[2.8rem]">
              Demonstrate what you know through your work.
            </h2>

            <p className="mt-6 max-w-xl text-sm leading-8 text-slate-600 sm:text-base">
              Learning is supported by practical activities, scenario-based
              assessments and project work. Final academic review forms part
              of the process for candidates seeking an eligible credential.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/verify-certificate"
                className="inline-flex h-12 items-center gap-2 bg-[#101D35] px-6 text-sm font-semibold text-white transition hover:bg-[#263750]"
              >
                <BadgeCheck className="h-4 w-4 text-[#E1C779]" />
                Verify a certificate
              </Link>

              <Link
                to="/faqs"
                className="inline-flex h-12 items-center gap-2 border border-[#101D35]/20 bg-white px-6 text-sm font-semibold text-[#101D35] transition hover:border-[#C6A34A]"
              >
                Read the FAQs
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="border border-[#101D35]/10 bg-white p-6 shadow-[0_15px_45px_rgba(16,29,53,0.07)] sm:p-9">
            <div className="flex items-center gap-4 border-b border-slate-200 pb-6">
              <div className="flex h-12 w-12 items-center justify-center bg-[#101D35] text-[#E1C779]">
                <GraduationCap className="h-6 w-6" />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#9A792B]">
                  Academic progression
                </p>
                <h3 className="mt-1 text-lg font-semibold text-[#101D35]">
                  From learning to evidence
                </h3>
              </div>
            </div>

            <div className="space-y-6 py-7">
              {[
                {
                  title: 'Learning modules',
                  detail: 'Guided content and academic resources',
                },
                {
                  title: 'Practical assessments',
                  detail: 'Applied knowledge and evaluation',
                },
                {
                  title: 'Portfolio development',
                  detail: 'Evidence of completed learning activities',
                },
                {
                  title: 'Final project review',
                  detail: 'Review against applicable academic criteria',
                },
              ].map((item, index) => (
                <div key={item.title} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#C6A34A]/40 bg-[#F5F3EE] text-xs font-bold text-[#8A6A22]">
                    {index + 1}
                  </span>

                  <div>
                    <p className="text-sm font-semibold text-[#101D35]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3 border-t border-slate-200 pt-5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#A78332]" />

              <p className="text-xs leading-6 text-slate-600">
                Credential decisions are subject to the applicable programme
                requirements and required academic approvals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#101D35]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-9 px-5 py-16 sm:px-8 sm:py-20 lg:flex-row lg:items-center lg:px-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E1C779]">
              Begin your journey
            </p>

            <h2 className="mt-5 font-serif text-3xl leading-tight text-white sm:text-4xl">
              Take the next step in your professional development.
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Explore the available programmes, understand the entry
              requirements and discover the learning pathway that fits your
              professional direction.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Link
              to="/programmes"
              className="inline-flex h-12 items-center justify-center gap-2 bg-[#C6A34A] px-7 text-sm font-bold text-[#101D35] transition hover:bg-[#DCC47F]"
            >
              Explore programmes
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <Link
              to="/admissions"
              className="inline-flex h-12 items-center justify-center gap-2 border border-white/30 px-7 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Admissions
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
