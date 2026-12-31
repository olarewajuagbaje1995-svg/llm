
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  BookOpen,
  BookOpenCheck,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FolderKanban,
  GraduationCap,
  LockKeyhole,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { AnnouncementFlash } from '@/components/ui/AnnouncementFlash'
import { supabase, isSupabaseReady } from '@/lib/supabase'

interface ProgrammeRow {
  id: string
  title?: string
  name?: string
  slug?: string
  summary?: string | null
  description?: string | null
  code?: string | null
  status?: string | null
}

const FLAGSHIP_TRACKS = [
  {
    number: '01',
    eyebrow: 'PRIVACY & DATA PROTECTION',
    title: 'Data Protection & Privacy',
    subtitle: 'Building confidence in responsible data handling.',
    description:
      'Develop practical knowledge of privacy principles, data protection responsibilities, impact assessments, lawful processing and regulatory compliance.',
    href: '/programmes/data-protection-privacy',
    icon: ShieldCheck,
    focus: ['Privacy principles', 'Regulatory compliance', 'Data governance'],
  },
  {
    number: '02',
    eyebrow: 'RESPONSIBLE TECHNOLOGY',
    title: 'AI Governance',
    subtitle: 'Guiding the responsible use of artificial intelligence.',
    description:
      'Understand AI governance frameworks, model risk, accountability, human oversight and the controls needed for responsible AI adoption.',
    href: '/programmes/ai-governance',
    icon: BrainCircuit,
    focus: ['AI accountability', 'Model risk', 'Responsible AI'],
  },
  {
    number: '03',
    eyebrow: 'SECURITY & ASSURANCE',
    title: 'Cybersecurity & GRC',
    subtitle: 'Strengthening organisational resilience.',
    description:
      'Build knowledge of information security, governance, risk assessment, control testing, compliance and organisational resilience.',
    href: '/programmes/cybersecurity-grc',
    icon: LockKeyhole,
    focus: ['Information security', 'Risk management', 'Control assurance'],
  },
]

const ACADEMIC_STEPS = [
  {
    number: '01',
    title: 'Discover',
    description: 'Explore programmes and identify your professional learning pathway.',
    icon: BookOpen,
  },
  {
    number: '02',
    title: 'Apply & enrol',
    description: 'Complete the admissions process and join an available cohort.',
    icon: ClipboardCheck,
  },
  {
    number: '03',
    title: 'Learn & practise',
    description: 'Work through structured modules, lessons and practical activities.',
    icon: GraduationCap,
  },
  {
    number: '04',
    title: 'Demonstrate',
    description: 'Complete scenario-based assessments and the cohort challenge.',
    icon: Target,
  },
  {
    number: '05',
    title: 'Build evidence',
    description: 'Develop your professional portfolio and final project.',
    icon: FolderKanban,
  },
  {
    number: '06',
    title: 'Earn recognition',
    description: 'Meet academic requirements and receive an eligible verified credential.',
    icon: Award,
  },
]

const LEARNING_FEATURES = [
  {
    icon: BookOpenCheck,
    title: 'Structured curriculum',
    description:
      'Organised programmes, modules and lessons with defined learning objectives.',
  },
  {
    icon: CalendarDays,
    title: '30-day cohort challenge',
    description:
      'A guided learning challenge designed to encourage consistency and practical engagement.',
  },
  {
    icon: ClipboardCheck,
    title: 'Scenario-based assessment',
    description:
      'Apply your knowledge to realistic cases and demonstrate your understanding.',
  },
  {
    icon: FolderKanban,
    title: 'Professional portfolio',
    description:
      'Build a collection of assessed work and project evidence as you progress.',
  },
  {
    icon: Users,
    title: 'Human assessment',
    description:
      'Final projects receive human review against the applicable academic criteria.',
  },
  {
    icon: BadgeCheck,
    title: 'Verifiable credentials',
    description:
      'Eligible graduates receive certificates with a public verification pathway.',
  },
]

const PILLARS = [
  {
    number: '01',
    title: 'Professional knowledge',
    description:
      'Understand the principles, frameworks and responsibilities shaping the digital environment.',
  },
  {
    number: '02',
    title: 'Practical application',
    description:
      'Connect knowledge to realistic scenarios, structured assessments and project-based learning.',
  },
  {
    number: '03',
    title: 'Professional judgement',
    description:
      'Develop the confidence and judgement needed to approach complex professional responsibilities.',
  },
]

export function HomePage() {
  const [publishedProgrammes, setPublishedProgrammes] = useState<ProgrammeRow[]>([])
  const [isLoadingProgrammes, setIsLoadingProgrammes] = useState(true)
  const [isMockMode, setIsMockMode] = useState(!isSupabaseReady)

  useEffect(() => {
    let active = true

    async function loadProgrammes() {
      if (!isSupabaseReady || !supabase) {
        if (active) {
          setIsMockMode(true)
          setIsLoadingProgrammes(false)
        }
        return
      }

      try {
        const { data, error } = await supabase
          .from('programmes')
          .select('id, title, slug, description, status')
          .eq('status', 'published')
          .limit(12)

        if (!active) return

        if (error) {
          setIsMockMode(true)
          setPublishedProgrammes([])
        } else {
          setIsMockMode(false)
          setPublishedProgrammes((data as ProgrammeRow[]) ?? [])
        }
      } catch {
        if (active) {
          setIsMockMode(true)
          setPublishedProgrammes([])
        }
      } finally {
        if (active) setIsLoadingProgrammes(false)
      }
    }

    void loadProgrammes()

    return () => {
      active = false
    }
  }, [])

  const additionalProgrammes = useMemo(() => {
    const flagshipSlugs = new Set(
      FLAGSHIP_TRACKS.map((track) => track.href.split('/').pop()),
    )

    const flagshipTitles = new Set(
      FLAGSHIP_TRACKS.map((track) => track.title.toLowerCase()),
    )

    return publishedProgrammes.filter((programme) => {
      const slug = programme.slug?.toLowerCase()
      const title = (programme.title || programme.name || '').toLowerCase()

      return (
        !flagshipSlugs.has(slug || '') &&
        !flagshipTitles.has(title)
      )
    })
  }, [publishedProgrammes])

  return (
    <main className="overflow-x-clip bg-white text-[#152238]">
      <AnnouncementFlash />
      <SEO
        title="IDPPAG Academy | Professional Education in Digital Trust"
        description="Develop professional knowledge and practical capabilities in data protection and privacy, AI governance, and cybersecurity and GRC."
      />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#F5F3EE]">
        <div className="absolute right-0 top-0 hidden h-full w-[42%] bg-[#EAE5D9] lg:block" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:px-10 lg:py-24">

          {/* Hero copy */}
          <div className="relative z-10">
            {isMockMode && (
              <div className="mb-5">
                <MockIndicator message="Preview mode — programme catalogue is using the local development experience." />
              </div>
            )}

            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#C6A34A]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A6A22]">
                IDPPAG Academy
              </span>
            </div>

            <h1 className="max-w-2xl font-serif text-[2.65rem] font-medium leading-[1.12] tracking-[-0.045em] text-[#101D35] sm:text-5xl lg:text-[4.25rem]">
              Advancing knowledge for a more
              <span className="text-[#A78332]"> trusted digital future.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Develop the knowledge, practical capabilities and professional
              judgement needed to navigate data protection, artificial
              intelligence governance and cybersecurity.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/programmes"
                className="group inline-flex h-13 items-center justify-center gap-3 rounded-md bg-[#101D35] px-7 text-sm font-semibold text-white transition hover:bg-[#263750] focus:outline-none focus:ring-2 focus:ring-[#C6A34A] focus:ring-offset-2"
              >
                Explore our programmes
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
                  Structured learning
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#A78332]" />
                  Practical assessment
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#A78332]" />
                  Project-based development
                </span>
              </div>
            </div>
          </div>

          {/* Hero image */}
          <div className="relative z-10">
            <div className="relative overflow-hidden rounded-sm bg-[#101D35] shadow-[0_25px_70px_rgba(16,29,53,0.18)]">
              <img
                src="https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1400&q=85"
                alt="Students and professionals participating in a learning environment"
                className="h-[350px] w-full object-cover sm:h-[450px] lg:h-[530px]"
                fetchPriority="high"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#101D35]/85 via-[#101D35]/10 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-9">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E1C779]">
                  Knowledge. Practice. Impact.
                </p>

                <h2 className="mt-3 max-w-md font-serif text-2xl leading-snug text-white sm:text-3xl">
                  Preparing professionals for the responsibilities of a
                  changing digital world.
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
                Our approach
              </p>
              <p className="mt-2 text-sm font-semibold leading-6 text-[#101D35]">
                Knowledge developed through practical application.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INSTITUTIONAL POSITIONING STRIP */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-0 px-5 sm:px-8 md:grid-cols-3 lg:px-10">
          {[
            {
              title: 'Our focus',
              detail: 'Digital trust and governance',
            },
            {
              title: 'Our approach',
              detail: 'Structured, practical education',
            },
            {
              title: 'Our outcome',
              detail: 'Knowledge demonstrated through work',
            },
          ].map((item, index) => (
            <div
              key={item.title}
              className={`py-6 md:px-7 ${
                index !== 0 ? 'border-t border-slate-200 md:border-l md:border-t-0' : ''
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

      {/* INTRODUCTION */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-20">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              About the Academy
            </p>

            <h2 className="mt-5 font-serif text-3xl leading-tight tracking-tight text-[#101D35] sm:text-4xl lg:text-[2.8rem]">
              Education that goes beyond understanding.
            </h2>
          </div>

          <div>
            <p className="text-base leading-8 text-slate-600 sm:text-lg">
              IDPPAG Academy is focused on developing professionals who can
              translate knowledge into responsible action. Our learning
              approach connects academic understanding with realistic
              professional challenges, assessment and applied project work.
            </p>

            <Link
              to="/about"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#101D35] transition hover:text-[#9A792B]"
            >
              Learn more about IDPPAG
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-8 border-t border-slate-200 pt-9 sm:grid-cols-3 sm:gap-10">
          {PILLARS.map((pillar) => (
            <article key={pillar.number} className="relative">
              <span className="text-xs font-bold tracking-[0.16em] text-[#A78332]">
                {pillar.number}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-[#101D35]">
                {pillar.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                {pillar.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* PROGRAMMES */}
      <section className="bg-[#F7F8FA] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
                Academic programmes
              </p>

              <h2 className="mt-4 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
                Develop expertise in the areas shaping digital trust.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                Explore our professional learning pathways and find the
                programme that aligns with your interests and career direction.
              </p>
            </div>

            <Link
              to="/programmes"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#101D35] hover:text-[#9A792B]"
            >
              View all programmes
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {FLAGSHIP_TRACKS.map((track) => {
              const Icon = track.icon

              return (
                <article
                  key={track.number}
                  className="group flex h-full flex-col border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#C6A34A]/70 hover:shadow-[0_18px_45px_rgba(16,29,53,0.08)] sm:p-8"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-[0.16em] text-[#9A792B]">
                      {track.number}
                    </span>

                    <Icon className="h-6 w-6 text-[#A78332]" strokeWidth={1.6} />
                  </div>

                  <div className="mt-10">
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                      {track.eyebrow}
                    </p>

                    <h3 className="mt-3 font-serif text-2xl leading-tight text-[#101D35]">
                      {track.title}
                    </h3>

                    <p className="mt-3 text-sm font-semibold leading-6 text-[#9A792B]">
                      {track.subtitle}
                    </p>

                    <p className="mt-5 text-sm leading-7 text-slate-600">
                      {track.description}
                    </p>
                  </div>

                  <div className="mt-7 border-t border-slate-100 pt-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                      Areas of focus
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {track.focus.map((item) => (
                        <span
                          key={item}
                          className="bg-[#F5F3EE] px-3 py-1.5 text-[11px] font-medium text-[#536174]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    to={track.href}
                    className="mt-auto inline-flex items-center gap-2 pt-7 text-sm font-bold text-[#101D35] transition group-hover:text-[#9A792B]"
                  >
                    Explore programme
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </article>
              )
            })}
          </div>

          {!isLoadingProgrammes && additionalProgrammes.length > 0 && (
            <div className="mt-14">
              <div className="border-b border-slate-200 pb-4">
                <h3 className="text-lg font-semibold text-[#101D35]">
                  More learning opportunities
                </h3>
              </div>

              <div className="grid gap-4 pt-6 md:grid-cols-2 lg:grid-cols-3">
                {additionalProgrammes.map((programme) => (
                  <Link
                    key={programme.id}
                    to={
                      programme.slug
                        ? `/programmes/${programme.slug}`
                        : '/programmes'
                    }
                    className="group border border-slate-200 bg-white p-5 transition hover:border-[#C6A34A] hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="font-semibold text-[#101D35]">
                        {programme.title ||
                          programme.name ||
                          'Professional programme'}
                      </h4>

                      <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-[#9A792B]" />
                    </div>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {programme.summary ||
                        programme.description ||
                        'Explore programme details and learning outcomes.'}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* LEARNING JOURNEY */}
      <section className="bg-[#101D35] py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E1C779]">
                The learning journey
              </p>

              <h2 className="mt-5 max-w-lg font-serif text-3xl leading-tight sm:text-4xl lg:text-[2.8rem]">
                From knowledge to demonstrated professional capability.
              </h2>

              <p className="mt-6 max-w-md text-sm leading-8 text-slate-300 sm:text-base">
                Our learning model connects guided instruction, practical
                challenges, assessments and final project review into a
                structured academic journey.
              </p>

              <Link
                to="/how-it-works"
                className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#E1C779] transition hover:text-white"
              >
                Understand how learning works
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {ACADEMIC_STEPS.map((step) => {
                const Icon = step.icon

                return (
                  <div
                    key={step.number}
                    className="group grid grid-cols-[42px_1fr_24px] items-start gap-4 py-6 transition hover:bg-white/[0.035] sm:grid-cols-[52px_1fr_24px] sm:gap-6"
                  >
                    <span className="text-sm font-semibold text-[#E1C779]">
                      {step.number}
                    </span>

                    <div>
                      <h3 className="text-base font-semibold text-white sm:text-lg">
                        {step.title}
                      </h3>

                      <p className="mt-2 max-w-lg text-sm leading-7 text-slate-400">
                        {step.description}
                      </p>
                    </div>

                    <Icon className="mt-1 h-5 w-5 text-[#C6A34A] opacity-70 transition group-hover:opacity-100" />
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* LEARNING EXPERIENCE */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
            The learning experience
          </p>

          <h2 className="mt-4 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
            A connected approach to professional development.
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
            Learning is supported by an organised academic environment that
            helps students move from lessons to assessment and applied work.
          </p>
        </div>

        <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {LEARNING_FEATURES.map((feature, index) => {
            const Icon = feature.icon

            return (
              <article key={feature.title} className="group">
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
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {feature.description}
                </p>
              </article>
            )
          })}
        </div>
      </section>

      {/* ASSESSMENT AND CREDENTIALS */}
      <section className="bg-[#F5F3EE] py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:gap-20 lg:px-10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Evidence & achievement
            </p>

            <h2 className="mt-5 max-w-xl font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl lg:text-[2.8rem]">
              Let your professional knowledge speak through your work.
            </h2>

            <p className="mt-6 max-w-xl text-sm leading-8 text-slate-600 sm:text-base">
              Students develop evidence of their learning through scenario
              assessments, practical submissions, portfolio work and a final
              project. Credential decisions follow the applicable academic
              requirements and human review process.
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
                to="/how-it-works"
                className="inline-flex h-12 items-center gap-2 border border-[#101D35]/20 px-6 text-sm font-semibold text-[#101D35] transition hover:bg-white"
              >
                Our academic process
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
                  Learning with evidence
                </h3>
              </div>
            </div>

            <div className="space-y-6 py-7">
              {[
                ['Learning modules', 'Guided content and academic resources'],
                ['Scenario assessments', 'Applied knowledge and feedback'],
                ['Professional portfolio', 'Evidence of completed work'],
                ['Final project review', 'Human assessor evaluation'],
              ].map(([title, detail], index) => (
                <div key={title} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#C6A34A]/40 bg-[#F5F3EE] text-xs font-bold text-[#8A6A22]">
                    {index + 1}
                  </span>

                  <div>
                    <p className="text-sm font-semibold text-[#101D35]">
                      {title}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3 border-t border-slate-200 pt-5">
              <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-[#A78332]" />

              <p className="text-xs leading-6 text-slate-600">
                Certificates are issued only after the applicable academic
                requirements and required approvals have been completed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ADMISSIONS CTA */}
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
              Explore the programmes, understand the entry requirements and
              begin your application to IDPPAG Academy.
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
              to="/login"
              className="inline-flex h-12 items-center justify-center gap-2 border border-white/30 px-7 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Student login
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
