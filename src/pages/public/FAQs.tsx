
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  HelpCircle,
  MessageSquare,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Input } from '@/components/ui/Input'

type FaqCategory = 'all' | 'programmes' | 'assessments' | 'admissions'

interface FaqItem {
  id: string
  category: Exclude<FaqCategory, 'all'>
  categoryLabel: string
  q: string
  a: string
}

const FAQS: FaqItem[] = [
  {
    id: 'programmes',
    category: 'programmes',
    categoryLabel: 'Programmes',
    q: 'What programmes does IDPPAG Academy offer?',
    a: 'IDPPAG Academy offers three core tracks: Data Protection & Privacy (NDPA and UK GDPR), AI Governance, and Cybersecurity & GRC.',
  },
  {
    id: 'duration',
    category: 'programmes',
    categoryLabel: 'Programmes',
    q: 'How long are the programmes and 30-day challenge?',
    a: 'Each cohort operates on a fixed 30-day challenge timetable with compulsory deadlines and controlled, approved extension records. Paid learning materials remain available for revision after the challenge window.',
  },
  {
    id: 'scenarios',
    category: 'assessments',
    categoryLabel: 'Assessments',
    q: 'How do module scenario examinations work?',
    a: 'After every module, three scenarios are presented and you choose one to complete and submit. Passed work is marked against the approved rubric (70% pass benchmark) and automatically added to your portfolio.',
  },
  {
    id: 'certificate',
    category: 'assessments',
    categoryLabel: 'Certification',
    q: 'Is there a certificate on completion, and how is it approved?',
    a: 'Yes. Certificates are generated only after all eligibility checks pass—including compulsory modules, scenario assessments, 30-day challenge requirements, badges, and final project approval by a qualified human assessor.',
  },
  {
    id: 'verify',
    category: 'assessments',
    categoryLabel: 'Verification',
    q: 'Can employers verify a certificate publicly?',
    a: 'Yes. The Verify Certificate portal supports serial number lookup and QR verification without exposing private student records or assessment files.',
  },
  {
    id: 'apply',
    category: 'admissions',
    categoryLabel: 'Admissions',
    q: 'How do I apply, and is registration the same as enrolment?',
    a: 'No. Creating an account and submitting an application are separate from active enrolment. Visit Admissions to select a programme and cohort; classroom access activates only after server-verified payment.',
  },
  {
    id: 'payments',
    category: 'admissions',
    categoryLabel: 'Payments',
    q: 'How are payments and extensions handled?',
    a: 'Payments generate a unique reference and are verified server-side via webhooks before unlocking class access. Missed deadlines are flagged automatically, and any revised schedule requires an approved extension record.',
  },
]

const CATEGORIES: { value: FaqCategory; label: string }[] = [
  { value: 'all', label: 'All questions' },
  { value: 'programmes', label: 'Programmes' },
  { value: 'assessments', label: 'Assessments & certification' },
  { value: 'admissions', label: 'Admissions & payment' },
]

const primaryLinkStyle =
  'inline-flex items-center justify-center gap-2 bg-[#101D35] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#263750]'

const outlineLinkStyle =
  'inline-flex items-center justify-center gap-2 border border-[#101D35] px-5 py-3 text-sm font-semibold text-[#101D35] transition-colors hover:bg-[#101D35] hover:text-white'

export function FAQsPage() {
  const [category, setCategory] = useState<FaqCategory>('all')
  const [query, setQuery] = useState('')
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    programmes: true,
  })

  const visibleFaqs = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()

    return FAQS.filter((item) => {
      const matchesCategory =
        category === 'all' || item.category === category

      const matchesSearch =
        !searchTerm ||
        item.q.toLowerCase().includes(searchTerm) ||
        item.a.toLowerCase().includes(searchTerm) ||
        item.categoryLabel.toLowerCase().includes(searchTerm)

      return matchesCategory && matchesSearch
    })
  }, [category, query])

  const toggleItem = (id: string) => {
    setOpenIds((previous) => ({
      ...previous,
      [id]: !previous[id],
    }))
  }

  const resetFilters = () => {
    setCategory('all')
    setQuery('')
  }

  return (
    <main className="overflow-x-clip bg-white text-[#152238]">
      <SEO
        title="FAQs | IDPPAG Academy"
        description="Find answers to frequently asked questions about IDPPAG Academy programmes, admissions, assessments, payments and certification."
      />

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#F5F3EE]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 h-[460px] w-[460px] rounded-full bg-[#EAE5D9] opacity-70"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-12 lg:px-10 lg:py-24">
          <div className="lg:col-span-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A792B]">
              Help & Academic Policy
            </p>

            <h1 className="mt-5 max-w-3xl font-serif text-4xl leading-[1.12] text-[#101D35] sm:text-5xl lg:text-6xl">
              Frequently asked questions.
              <span className="mt-2 block text-[#A78332]">
                Clear answers. Better understanding.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
              Find helpful information about our programmes, admissions,
              assessments, payments and certification process.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#faq-library" className={primaryLinkStyle}>
                Browse questions
                <ArrowRight className="h-4 w-4" />
              </a>

              <Link to="/contact" className={outlineLinkStyle}>
                Contact the Academy
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* HERO SUPPORTING PANEL */}
          <div className="lg:col-span-4">
            <div className="border border-[#DDD6C8] bg-white p-6 sm:p-7">
              <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#9A792B]">
                    Student information
                  </p>

                  <h2 className="mt-2 font-serif text-2xl text-[#101D35]">
                    Find the guidance you need
                  </h2>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#101D35] text-[#DCC47F]">
                  <HelpCircle className="h-6 w-6" />
                </div>
              </div>

              <p className="mt-5 text-sm leading-7 text-slate-600">
                Explore answers covering the important stages of your
                learning journey, from choosing a programme to completing
                assessments and receiving your credentials.
              </p>

              <div className="mt-6 space-y-4">
                {[
                  'Programme information',
                  'Assessment requirements',
                  'Admissions and payments',
                ].map((item, index) => (
                  <div key={item} className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[#A78332]">
                      0{index + 1}
                    </span>
                    <span className="text-sm font-medium text-[#263750]">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ CONTENT */}
      <section
        id="faq-library"
        className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
      >
        <div className="mb-8">
          <MockIndicator message="Preview mode — FAQ content is static; no backend is connected." />
        </div>

        {/* SEARCH AND FILTER */}
        <div className="border border-[#E1E5EA] bg-white p-5 sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#9A792B]">
                Help centre
              </p>

              <h2 className="mt-2 font-serif text-2xl text-[#101D35] sm:text-3xl">
                How can we help?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Search for a topic or browse questions by category.
              </p>
            </div>

            <div className="relative w-full lg:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search questions..."
                aria-label="Search frequently asked questions"
                className="h-12 rounded-none border-slate-300 bg-white pl-10 pr-10 focus:border-[#C6A34A] focus:ring-[#C6A34A]"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#101D35]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-[#E8E4DC] pt-5">
            {CATEGORIES.map((item) => {
              const active = category === item.value

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setCategory(item.value)}
                  aria-pressed={active}
                  className={`border px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'border-[#101D35] bg-[#101D35] text-white'
                      : 'border-[#E1E5EA] bg-white text-slate-600 hover:border-[#C6A34A] hover:text-[#101D35]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* QUESTIONS AND SUPPORT */}
        <div className="mt-12 grid items-start gap-10 lg:grid-cols-12">
          {/* QUESTIONS */}
          <div className="space-y-6 lg:col-span-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#9A792B]">
                  Frequently asked
                </p>

                <h2 className="mt-2 font-serif text-3xl text-[#101D35]">
                  Common questions
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Browse answers from the Academy.
                </p>
              </div>

              <p
                className="text-sm text-slate-500"
                aria-live="polite"
              >
                <span className="font-semibold text-[#101D35]">
                  {visibleFaqs.length}
                </span>{' '}
                {visibleFaqs.length === 1 ? 'question' : 'questions'}
              </p>
            </div>

            {visibleFaqs.length === 0 ? (
              <div className="border border-dashed border-slate-300 bg-[#F7F8FA] px-6 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center bg-white text-slate-500">
                  <HelpCircle className="h-6 w-6" />
                </div>

                <h3 className="mt-5 font-serif text-xl text-[#101D35]">
                  No matching questions
                </h3>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-slate-500">
                  We couldn't find an answer matching your search. Try a
                  different keyword or browse all questions.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 border border-[#101D35] px-5 py-2.5 text-sm font-semibold text-[#101D35] transition-colors hover:bg-[#101D35] hover:text-white"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleFaqs.map((item, index) => {
                  const isOpen = !!openIds[item.id]

                  return (
                    <article
                      key={item.id}
                      className={`border bg-white transition-colors ${
                        isOpen
                          ? 'border-[#C6A34A]'
                          : 'border-[#E1E5EA] hover:border-slate-300'
                      }`}
                    >
                      <h3>
                        <button
                          type="button"
                          onClick={() => toggleItem(item.id)}
                          aria-expanded={isOpen}
                          aria-controls={`faq-panel-${item.id}`}
                          className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
                        >
                          <span className="flex min-w-0 items-start gap-4">
                            <span className="hidden pt-1 font-mono text-xs text-[#A78332] sm:block">
                              {String(index + 1).padStart(2, '0')}
                            </span>

                            <span className="min-w-0">
                              <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.15em] text-[#9A792B]">
                                {item.categoryLabel}
                              </span>

                              <span className="block font-serif text-base leading-7 text-[#101D35] sm:text-lg">
                                {item.q}
                              </span>
                            </span>
                          </span>

                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center transition-colors ${
                              isOpen
                                ? 'bg-[#101D35] text-[#DCC47F]'
                                : 'bg-[#F5F3EE] text-[#101D35]'
                            }`}
                          >
                            <ChevronDown
                              className={`h-4 w-4 transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </span>
                        </button>
                      </h3>

                      {isOpen && (
                        <div
                          id={`faq-panel-${item.id}`}
                          className="border-t border-[#E8E4DC] px-5 pb-6 pt-5 sm:px-6"
                        >
                          <p className="max-w-3xl text-sm leading-8 text-slate-600">
                            {item.a}
                          </p>
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </div>

          {/* SUPPORT SIDEBAR */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="bg-[#101D35] p-6 text-white sm:p-7">
              <div className="flex h-12 w-12 items-center justify-center bg-white/10 text-[#DCC47F]">
                <MessageSquare className="h-5 w-5" />
              </div>

              <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-[#DCC47F]">
                Need assistance?
              </p>

              <h2 className="mt-2 font-serif text-2xl">
                Talk to our team
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-300">
                Our team can help with programme enquiries, admission
                requirements, payment questions and certificate verification.
              </p>

              <div className="mt-7 space-y-3">
                <Link
                  to="/contact"
                  className="flex min-h-11 w-full items-center justify-center gap-2 bg-[#C6A34A] px-4 py-3 text-sm font-semibold text-[#101D35] transition-colors hover:bg-[#DCC47F]"
                >
                  Contact the Academy
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/verify-certificate"
                  className="flex min-h-11 w-full items-center justify-center border border-white/30 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Verify a certificate
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* POLICY LINKS */}
            <div className="border border-[#E1E5EA] bg-white p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center bg-[#F5F3EE] text-[#A78332]">
                  <ShieldCheck className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="font-serif text-xl text-[#101D35]">
                    Academy policies
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Important information and guidelines.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-[#E8E4DC] pt-5">
                {[
                  { label: 'Privacy notice', to: '/privacy-notice' },
                  { label: 'Cookie notice', to: '/cookie-notice' },
                  { label: 'Terms of use', to: '/terms' },
                  { label: 'Refund policy', to: '/refund-policy' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="text-sm font-medium text-slate-600 transition-colors hover:text-[#A78332]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#F5F3EE]">
        <div className="mx-auto max-w-7xl px-5 py-16 text-center sm:px-8 sm:py-20 lg:px-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A792B]">
            Continue exploring
          </p>

          <h2 className="mx-auto mt-4 max-w-2xl font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
            Your learning journey starts with clarity.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
            Discover our specialist programmes and learn more about the
            opportunities available at IDPPAG Academy.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/programmes" className={primaryLinkStyle}>
              Explore programmes
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link to="/admissions" className={outlineLinkStyle}>
              View admissions
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default FAQsPage
