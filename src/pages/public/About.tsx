
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  FileCheck2,
  GraduationCap,
  Layers3,
  Scale,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1600&q=85'

const PILLARS = [
  {
    number: '01',
    label: 'Our vision',
    title: 'A more trusted digital environment.',
    description:
      'To contribute to a future where individuals and organisations have the knowledge, expertise and confidence to navigate digital transformation responsibly.',
    icon: Compass,
  },
  {
    number: '02',
    label: 'Our mission',
    title: 'Turning knowledge into professional capability.',
    description:
      'To develop competent professionals through structured education, practical learning, relevant assessments and responsible professional development.',
    icon: Target,
  },
  {
    number: '03',
    label: 'Our mandate',
    title: 'Promoting accountability and excellence.',
    description:
      'To strengthen professional understanding of data protection, AI governance, cybersecurity and digital risk through education and applied practice.',
    icon: Scale,
  },
]

const VALUES = [
  {
    number: '01',
    title: 'Professional Excellence',
    description:
      'We promote high standards of learning, practical competence and continuous professional development.',
    icon: Award,
  },
  {
    number: '02',
    title: 'Integrity and Accountability',
    description:
      'We encourage responsible decisions, ethical conduct and accountability in the use of digital technologies.',
    icon: ShieldCheck,
  },
  {
    number: '03',
    title: 'Practical Knowledge',
    description:
      'We connect professional concepts with real-world situations, organisational challenges and applied learning.',
    icon: BookOpen,
  },
  {
    number: '04',
    title: 'Continuous Development',
    description:
      'We support professionals in adapting to emerging technologies, changing regulations and evolving risks.',
    icon: GraduationCap,
  },
]

const ACADEMIC_FEATURES = [
  {
    number: '01',
    title: 'Structured learning pathways',
    description:
      'Organised programmes, modules and lessons provide learners with a clear academic direction.',
    icon: Layers3,
  },
  {
    number: '02',
    title: 'Practical assessments',
    description:
      'Scenario-based assessments and assignments help learners demonstrate their understanding.',
    icon: FileCheck2,
  },
  {
    number: '03',
    title: 'Academic oversight',
    description:
      'Defined assessment criteria, feedback and qualified human review support academic standards.',
    icon: Users,
  },
]

const INSTITUTIONAL_FOCUS = [
  'Professional specialisation pathways',
  'Structured modules and lessons',
  'Practical scenario-based assessments',
  'Portfolio and final project reviews',
  'Defined academic assessment standards',
  'Credential verification processes',
]

export function AboutPage() {
  return (
    <main className="overflow-x-clip bg-white text-[#152238]">
      <SEO
        title="About Us | IDPPAG Academy"
        description="Discover the vision, mission, values and academic approach of IDPPAG Academy, advancing professional education in data protection, AI governance and cybersecurity."
      />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#F5F3EE]">
        <div className="absolute right-0 top-0 hidden h-full w-[42%] bg-[#EAE5D9] lg:block" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:px-10 lg:py-24">

          <div className="relative z-10">
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-9 bg-[#C6A34A]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A6A22]">
                About IDPPAG Academy
              </span>
            </div>

            <h1 className="max-w-2xl font-serif text-[2.65rem] font-medium leading-[1.12] tracking-[-0.045em] text-[#101D35] sm:text-5xl lg:text-[4.1rem]">
              Preparing professionals for a more
              <span className="text-[#A78332]">
                {' '}responsible digital future.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              We develop the knowledge, practical capabilities and
              professional judgement needed to navigate the evolving
              digital world with confidence and responsibility.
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
                to="/contact"
                className="inline-flex h-13 items-center justify-center gap-2 rounded-md border border-[#101D35]/20 bg-white/60 px-7 text-sm font-semibold text-[#101D35] transition hover:border-[#C6A34A] hover:bg-white"
              >
                Get in touch
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 border-t border-[#101D35]/10 pt-6">
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-600 sm:text-sm">
                {[
                  'Data protection',
                  'AI governance',
                  'Cybersecurity',
                ].map((item) => (
                  <span key={item} className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#A78332]" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-10">
            <div className="relative overflow-hidden rounded-sm bg-[#101D35] shadow-[0_25px_70px_rgba(16,29,53,0.18)]">
              <img
                src={HERO_IMAGE}
                alt="Learners participating in a professional educational environment"
                className="h-[350px] w-full object-cover sm:h-[450px] lg:h-[530px]"
                fetchPriority="high"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#101D35]/85 via-[#101D35]/10 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-9">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E1C779]">
                  Knowledge. Practice. Impact.
                </p>

                <h2 className="mt-3 max-w-md font-serif text-2xl leading-snug text-white sm:text-3xl">
                  Building the expertise behind a safer digital future.
                </h2>

                <p className="mt-3 max-w-md text-sm leading-7 text-white/75">
                  Knowledge, practical skills and responsible judgement
                  for the digital age.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 hidden w-52 border border-[#C6A34A]/40 bg-white p-4 shadow-lg sm:block lg:-left-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9A792B]">
                Our purpose
              </p>
              <p className="mt-2 text-sm font-semibold leading-6 text-[#101D35]">
                Advancing professional knowledge and digital trust.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INSTITUTIONAL POSITIONING */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-0 px-5 sm:px-8 md:grid-cols-3 lg:px-10">
          {[
            {
              title: 'Our identity',
              detail: 'Professional education and development',
            },
            {
              title: 'Our specialisation',
              detail: 'Digital trust and governance',
            },
            {
              title: 'Our commitment',
              detail: 'Knowledge translated into practice',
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

      {/* WHO WE ARE */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-20">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Who we are
            </p>

            <h2 className="mt-5 font-serif text-3xl leading-tight tracking-tight text-[#101D35] sm:text-4xl lg:text-[2.8rem]">
              Education for the challenges of a changing digital world.
            </h2>
          </div>

          <div>
            <p className="text-base leading-8 text-slate-600 sm:text-lg">
              IDPPAG Academy is a professional learning institution focused
              on developing expertise in data protection and privacy,
              artificial intelligence governance, cybersecurity and
              governance, risk and compliance.
            </p>

            <p className="mt-5 text-base leading-8 text-slate-600">
              We recognise that digital transformation brings both
              opportunities and responsibilities. Organisations need
              professionals who can understand emerging technologies,
              interpret regulatory expectations and make informed decisions
              about digital risks.
            </p>

            <p className="mt-5 text-base leading-8 text-slate-600">
              Our approach connects structured education with practical
              scenarios, assignments, portfolio development and academic
              assessment. The objective is to help learners move beyond
              theoretical understanding towards demonstrable professional
              capability.
            </p>

            <Link
              to="/programmes"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#101D35] transition hover:text-[#9A792B]"
            >
              Explore our learning pathways
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-8 border-t border-slate-200 pt-9 sm:grid-cols-3 sm:gap-10">
          {[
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

      {/* VISION, MISSION AND MANDATE */}
      <section className="bg-[#F7F8FA] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Our foundations
            </p>

            <h2 className="mt-4 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
              What guides our institution.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              Our vision, mission and mandate define our direction and
              the contribution we aim to make through professional education.
            </p>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon

              return (
                <article
                  key={pillar.number}
                  className="group flex h-full flex-col border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#C6A34A]/70 hover:shadow-[0_18px_45px_rgba(16,29,53,0.08)] sm:p-8"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-[0.16em] text-[#9A792B]">
                      {pillar.number}
                    </span>

                    <Icon className="h-6 w-6 text-[#A78332]" strokeWidth={1.6} />
                  </div>

                  <p className="mt-9 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                    {pillar.label}
                  </p>

                  <h3 className="mt-3 font-serif text-2xl leading-tight text-[#101D35]">
                    {pillar.title}
                  </h3>

                  <p className="mt-5 text-sm leading-7 text-slate-600">
                    {pillar.description}
                  </p>

                  <div className="mt-auto border-t border-slate-100 pt-6 mt-7">
                    <span className="text-xs font-semibold text-[#9A792B]">
                      IDPPAG Academy
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* OUR VALUES */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
            What guides us
          </p>

          <h2 className="mt-4 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
            The values behind our work.
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
            Our values shape the learning experience, the standards we
            promote and the professionals we aim to develop.
          </p>
        </div>

        <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value) => {
            const Icon = value.icon

            return (
              <article key={value.number} className="group">
                <div className="flex items-center justify-between border-b border-slate-200 pb-5">
                  <Icon
                    className="h-6 w-6 text-[#A78332]"
                    strokeWidth={1.6}
                  />

                  <span className="text-xs font-semibold tracking-[0.15em] text-slate-300">
                    {value.number}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-[#101D35]">
                  {value.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {value.description}
                </p>
              </article>
            )
          })}
        </div>
      </section>

      {/* ACADEMIC APPROACH */}
      <section className="bg-[#F5F3EE] py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:px-10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Our academic approach
            </p>

            <h2 className="mt-5 max-w-lg font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl lg:text-[2.8rem]">
              Learning should lead to demonstrable competence.
            </h2>

            <p className="mt-6 max-w-md text-sm leading-8 text-slate-600 sm:text-base">
              Professional development is more meaningful when learners
              can apply what they know. Our academic approach brings
              together structured learning, assessment and practical
              demonstration.
            </p>

            <Link
              to="/how-it-works"
              className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#101D35] transition hover:text-[#9A792B]"
            >
              Discover how learning works
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="divide-y divide-[#101D35]/10 border-y border-[#101D35]/10 bg-white">
            {ACADEMIC_FEATURES.map((feature) => {
              const Icon = feature.icon

              return (
                <article
                  key={feature.number}
                  className="grid grid-cols-[42px_1fr] gap-4 p-6 sm:grid-cols-[52px_1fr] sm:gap-6 sm:p-7"
                >
                  <span className="text-sm font-semibold text-[#A78332]">
                    {feature.number}
                  </span>

                  <div>
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5 text-[#A78332]" strokeWidth={1.6} />

                      <h3 className="text-base font-semibold text-[#101D35] sm:text-lg">
                        {feature.title}
                      </h3>
                    </div>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {feature.description}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* INSTITUTIONAL COMMITMENT */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Our commitment
            </p>

            <h2 className="mt-5 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
              Professional learning with purpose and direction.
            </h2>

            <p className="mt-5 text-sm leading-8 text-slate-600 sm:text-base">
              We believe that knowledge becomes valuable when it informs
              responsible decisions and meaningful professional action.
            </p>
          </div>

          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {INSTITUTIONAL_FOCUS.map((item, index) => (
              <div
                key={item}
                className="flex items-start gap-3 border-b border-slate-200 pb-5"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#A78332]" />

                <div>
                  <span className="text-[10px] font-bold tracking-[0.15em] text-[#A78332]">
                    0{index + 1}
                  </span>

                  <p className="mt-1 text-sm font-semibold leading-6 text-[#101D35]">
                    {item}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#101D35]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-9 px-5 py-16 sm:px-8 sm:py-20 lg:flex-row lg:items-center lg:px-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E1C779]">
              Join our learning community
            </p>

            <h2 className="mt-5 font-serif text-3xl leading-tight text-white sm:text-4xl">
              Be part of a more knowledgeable and responsible digital future.
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Explore our professional programmes and discover how
              structured learning can support your professional development.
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
              to="/contact"
              className="inline-flex h-12 items-center justify-center gap-2 border border-white/30 px-7 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Contact us
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
