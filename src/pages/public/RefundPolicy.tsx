
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CreditCard,
  FileText,
  Lock,
  ReceiptText,
  Scale,
  ShieldCheck,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { PageHeader, PageLayout } from '@/components/layouts'

const POLICY_PILLARS = [
  {
    icon: CalendarClock,
    number: '01',
    title: 'Eligibility & Timing',
    copy: 'Refund and cancellation eligibility should be assessed against the published cohort start date, applicable intake conditions and the learner’s participation or access status.',
  },
  {
    icon: CreditCard,
    number: '02',
    title: 'Payment Verification',
    copy: 'Payment claims should be checked against confirmed transaction records and payment references before any refund or billing adjustment is approved.',
  },
  {
    icon: ReceiptText,
    number: '03',
    title: 'Refund Requests',
    copy: 'Requests should include sufficient information to identify the applicant, programme, cohort and relevant payment so that the Academy can review the case.',
  },
  {
    icon: Lock,
    number: '04',
    title: 'Access & Enrolment',
    copy: 'Where a refund, cancellation or payment dispute affects enrolment, any changes to programme access should follow approved institutional procedures.',
  },
]

const LEGAL_LINKS = [
  { to: '/terms', label: 'Terms of Use' },
  { to: '/privacy-notice', label: 'Privacy Notice' },
  { to: '/cookie-notice', label: 'Cookie Notice' },
  { to: '/admissions', label: 'Admissions & Enrolment' },
]

const REQUEST_STEPS = [
  {
    number: '01',
    title: 'Submit your request',
    description:
      'Contact the Academy with your registered email, programme and cohort details.',
  },
  {
    number: '02',
    title: 'Provide payment information',
    description:
      'Include your payment reference or transaction evidence where applicable.',
  },
  {
    number: '03',
    title: 'Review and verification',
    description:
      'The relevant Academy team reviews the request and checks the supporting records.',
  },
  {
    number: '04',
    title: 'Receive a decision',
    description:
      'You will be informed of the outcome and any applicable next steps.',
  },
]

export function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-background pb-20 text-slate-900">
      <SEO
        title="Refund Policy | IDPPAG Academy"
        description="Understand IDPPAG Academy's proposed refund, cancellation, payment review and enrolment procedures."
      />

      <PageLayout>
        <PageHeader
          eyebrow="Governance & Finance"
          title="Refund Policy"
          description="Information about refund requests, payment verification, cancellations and enrolment-related financial matters at IDPPAG Academy."
          actions={
            <Link to="/">
              <Button
                size="sm"
                variant="outline"
                className="gap-2 border-slate-200 text-navy-900 hover:border-gold-500 hover:bg-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          }
        />

        <main className="container mx-auto space-y-8 px-5 pt-8 sm:px-8 lg:px-10 lg:pt-10">
          <MockIndicator message="Preview mode — This refund policy is a draft and requires financial and institutional approval before publication." />

          {/* Introduction */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="grid lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="space-y-4 p-6 sm:p-9 lg:p-10">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-warm-700">
                  <ReceiptText className="h-4 w-4" />
                  Finance & enrolment
                </div>

                <h2 className="max-w-2xl text-2xl font-bold leading-tight tracking-tight text-navy-900 sm:text-3xl">
                  Clear financial processes. Fair and transparent reviews.
                </h2>

                <p className="max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                  This notice outlines the proposed approach to refund
                  requests, payment verification and cancellations
                  associated with IDPPAG Academy programmes and cohorts.
                </p>
              </div>

              <div className="hidden h-full min-h-[190px] w-48 items-center justify-center border-l border-slate-100 bg-slate-50 lg:flex">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-navy-900 text-gold-300">
                  <CreditCard className="h-12 w-12" strokeWidth={1.5} />
                </div>
              </div>
            </div>
          </section>

          {/* Draft warning */}
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />

            <div className="space-y-1">
              <h2 className="text-sm font-bold text-amber-900">
                Draft policy — financial approval required
              </h2>

              <p className="text-sm leading-relaxed text-amber-900/80">
                This is a proposed policy summary, not a final refund
                commitment. Refund eligibility, timelines, deductions
                and payment procedures must be formally approved and
                published before being applied to learners.
              </p>
            </div>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Main policy */}
            <div className="space-y-10 lg:col-span-8">
              {/* Section 1 */}
              <section className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-warm-700">
                    Section 01
                  </p>

                  <h2 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
                    Scope & General Principles
                  </h2>

                  <p className="text-sm leading-7 text-slate-600">
                    This proposed policy applies to programme fees and
                    other approved payments made in connection with
                    IDPPAG Academy learning programmes.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                      <Scale className="h-5 w-5" />
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-bold text-navy-900">
                        Fair and documented decisions
                      </h3>

                      <p className="text-sm leading-7 text-slate-600">
                        Each refund or cancellation request should be
                        reviewed against the applicable programme
                        conditions, payment records and published
                        financial terms.
                      </p>

                      <p className="text-sm leading-7 text-slate-600">
                        Applicants should receive clear information
                        about the review outcome and any approved
                        financial adjustment.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 2 */}
              <section className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-warm-700">
                    Section 02
                  </p>

                  <h2 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
                    Refund & Payment Considerations
                  </h2>

                  <p className="text-sm leading-7 text-slate-600">
                    The following areas should guide the assessment of
                    financial requests under the final approved policy.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {POLICY_PILLARS.map((item) => {
                    const Icon = item.icon

                    return (
                      <article
                        key={item.number}
                        className="rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-200 hover:border-gold-500/60"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-gold-300">
                            <Icon className="h-5 w-5" />
                          </div>

                          <span className="text-xs font-semibold text-slate-400">
                            {item.number}
                          </span>
                        </div>

                        <h3 className="mb-2 font-bold text-navy-900">
                          {item.title}
                        </h3>

                        <p className="text-sm leading-6 text-slate-600">
                          {item.copy}
                        </p>
                      </article>
                    )
                  })}
                </div>
              </section>

              {/* Section 3 */}
              <section className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-warm-700">
                    Section 03
                  </p>

                  <h2 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
                    How to Submit a Refund Request
                  </h2>

                  <p className="text-sm leading-7 text-slate-600">
                    Learners seeking a refund or payment review should
                    contact the Academy through its official
                    communication channel.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                  <div className="space-y-6">
                    {REQUEST_STEPS.map((step, index) => (
                      <div key={step.number} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-gold-300">
                            {step.number}
                          </div>

                          {index !== REQUEST_STEPS.length - 1 && (
                            <div className="mt-2 h-full min-h-8 w-px bg-slate-200" />
                          )}
                        </div>

                        <div className="pb-3">
                          <h3 className="text-sm font-bold text-navy-900">
                            {step.title}
                          </h3>

                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Section 4 */}
              <section className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-warm-700">
                    Section 04
                  </p>

                  <h2 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
                    Deferrals & Cancellations
                  </h2>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                  <p className="text-sm leading-7 text-slate-600">
                    Requests to defer participation or cancel an
                    enrolment should be submitted through the
                    Academy's official communication channel.
                    Approval will depend on the published programme
                    and cohort conditions.
                  </p>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    The final policy should explain whether deferrals
                    attract additional fees, whether transfers between
                    cohorts are permitted and how cancellations affect
                    outstanding balances.
                  </p>
                </div>
              </section>

              {/* Section 5 */}
              <section className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-warm-700">
                    Section 05
                  </p>

                  <h2 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
                    Payment Disputes & Record Integrity
                  </h2>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                      <ShieldCheck className="h-5 w-5" />
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-bold text-navy-900">
                        Verification before adjustment
                      </h3>

                      <p className="text-sm leading-7 text-slate-600">
                        Payment discrepancies, duplicate transaction
                        reports and disputed settlements should be
                        investigated against available transaction
                        records before a financial decision is made.
                      </p>

                      <p className="text-sm leading-7 text-slate-600">
                        Any changes to enrolment or learning access
                        should be handled separately under the
                        Academy's approved academic and administrative
                        procedures.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 6 */}
              <section className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-warm-700">
                    Section 06
                  </p>

                  <h2 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
                    Important Financial Information
                  </h2>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                  <p className="text-sm leading-7 text-slate-600">
                    The final policy must state the applicable refund
                    eligibility windows, processing timelines,
                    approved deductions, payment channels and
                    circumstances where a refund may not be available.
                  </p>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Any approved financial terms should be made
                    available to applicants before payment so that
                    learners can make informed enrolment decisions.
                  </p>
                </div>
              </section>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5 lg:col-span-4">
              <div className="rounded-xl bg-navy-900 p-5 text-white sm:p-6">
                <div className="mb-5 flex items-center gap-3 border-b border-white/10 pb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-500/15 text-gold-300">
                    <FileText className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-300">
                      Policy Suite
                    </p>
                    <h2 className="font-bold">Related Documents</h2>
                  </div>
                </div>

                <nav aria-label="Related legal documents" className="space-y-2">
                  {LEGAL_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group flex items-center justify-between rounded-lg border border-white/10 px-3.5 py-3 text-sm text-slate-200 transition-colors hover:border-gold-500/50 hover:bg-white/5 hover:text-gold-300"
                    >
                      {item.label}

                      <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-gold-300" />
                    </Link>
                  ))}
                </nav>

                <div className="mt-5 border-t border-white/10 pt-5">
                  <p className="mb-3 text-xs leading-5 text-slate-300">
                    Have a question about a payment, refund or
                    cancellation?
                  </p>

                  <Link to="/contact" className="block">
                    <Button className="w-full bg-gold-500 font-bold text-navy-900 hover:bg-[#E1C779]">
                      Contact the Academy
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 text-navy-900">
                    <Lock className="h-4 w-4" />
                  </div>

                  <h3 className="text-sm font-bold text-navy-900">
                    Academic Record Integrity
                  </h3>
                </div>

                <p className="text-xs leading-6 text-slate-600">
                  Financial reviews and academic records should be
                  handled through their respective approved
                  procedures. Certificate status can be checked
                  through the official verification service.
                </p>

                <Link
                  to="/verify-certificate"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 hover:text-warm-700"
                >
                  Verify a certificate
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  Before enrolment
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Review the programme information and applicable
                  enrolment conditions before making payment.
                </p>

                <Link
                  to="/admissions"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 hover:text-warm-700"
                >
                  View admissions
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </div>
        </main>
      </PageLayout>
    </div>
  )
}
