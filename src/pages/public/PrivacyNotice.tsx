
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Database,
  FileText,
  Lock,
  Scale,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { PageHeader, PageLayout } from '@/components/layouts'

const DATA_CATEGORIES = [
  {
    name: 'Identity & Contact',
    detail:
      'Personal information such as your name, email address, phone number and profile details provided during registration or application.',
  },
  {
    name: 'Enrolment & Payments',
    detail:
      'Programme applications, cohort information, invoice references and relevant payment records, where applicable.',
  },
  {
    name: 'Academic & Assessment',
    detail:
      'Learning progress, assessment submissions, results, assessor feedback and project records associated with your studies.',
  },
  {
    name: 'Credentials & Verification',
    detail:
      'Certificate identifiers, completion records and limited credential information used to support certificate authenticity checks.',
  },
]

const LEGAL_LINKS = [
  { to: '/cookie-notice', label: 'Cookie Notice' },
  { to: '/terms', label: 'Terms of Use' },
  { to: '/refund-policy', label: 'Refund Policy' },
  { to: '/verify-certificate', label: 'Verify Certificate' },
]

const sectionHeadingClass =
  'text-xl sm:text-2xl font-bold tracking-tight text-navy-900'

export function PrivacyNoticePage() {
  return (
    <div className="min-h-screen bg-background pb-20 text-slate-900">
      <SEO
        title="Privacy Notice | IDPPAG Academy"
        description="Learn how IDPPAG Academy handles personal information across admissions, learning, assessment and certification."
      />

      <PageLayout>
        <PageHeader
          eyebrow="Governance & Legal"
          title="Privacy Notice"
          description="Understand how personal information is collected, used and protected throughout your experience with IDPPAG Academy."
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
          <MockIndicator message="Preview mode — This privacy notice is a draft and requires legal and institutional approval before publication." />

          {/* Policy introduction */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="grid lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="space-y-4 p-6 sm:p-9 lg:p-10">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-warm-700">
                  <ShieldCheck className="h-4 w-4" />
                  Data protection & privacy
                </div>

                <h2 className="max-w-2xl text-2xl font-bold leading-tight tracking-tight text-navy-900 sm:text-3xl">
                  Your information deserves to be handled with care.
                </h2>

                <p className="max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                  This notice outlines the types of personal information
                  that may be processed when you apply, enrol, participate
                  in learning activities or receive a credential from
                  IDPPAG Academy.
                </p>
              </div>

              <div className="hidden h-full min-h-[190px] w-48 items-center justify-center border-l border-slate-100 bg-slate-50 lg:flex">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-navy-900 text-gold-300">
                  <ShieldCheck className="h-12 w-12" strokeWidth={1.5} />
                </div>
              </div>
            </div>
          </section>

          {/* Draft warning */}
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-amber-900">
                Draft notice — approval required
              </h2>
              <p className="text-sm leading-relaxed text-amber-900/80">
                This is a draft policy summary. The final notice must be
                reviewed and approved by institutional leadership and
                appropriate legal advisers before it is published as
                IDPPAG Academy's official privacy policy.
              </p>
            </div>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Main content */}
            <div className="space-y-10 lg:col-span-8">
              {/* Section 1 */}
              <section className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-warm-700">
                    Section 01
                  </p>
                  <h2 className={sectionHeadingClass}>
                    Purpose & Data Minimisation
                  </h2>
                  <p className="text-sm leading-7 text-slate-600">
                    Personal information should only be collected and
                    processed where it is relevant to the operation and
                    delivery of IDPPAG Academy services.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div className="space-y-3">
                      <h3 className="font-bold text-navy-900">
                        Responsible information handling
                      </h3>
                      <p className="text-sm leading-7 text-slate-600">
                        Information may be processed for admissions,
                        enrolment administration, programme delivery,
                        assessment, learner support and certification.
                      </p>
                      <p className="text-sm leading-7 text-slate-600">
                        IDPPAG Academy should not collect more personal
                        information than is reasonably necessary for
                        these purposes. The final policy should explain
                        applicable retention periods and the procedures
                        for handling correction and deletion requests.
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
                  <h2 className={sectionHeadingClass}>
                    Categories of Information
                  </h2>
                  <p className="text-sm leading-7 text-slate-600">
                    Depending on how you use the Academy platform,
                    information may fall into the following categories.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {DATA_CATEGORIES.map((item, index) => (
                    <article
                      key={item.name}
                      className="rounded-xl border border-slate-200 bg-white p-5 transition-colors duration-200 hover:border-gold-500/60"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-50 text-navy-900">
                          <Database className="h-5 w-5" />
                        </div>
                        <span className="text-xs font-semibold text-slate-400">
                          0{index + 1}
                        </span>
                      </div>

                      <h3 className="mb-2 font-bold text-navy-900">
                        {item.name}
                      </h3>

                      <p className="text-sm leading-6 text-slate-600">
                        {item.detail}
                      </p>
                    </article>
                  ))}
                </div>
              </section>

              {/* Section 3 */}
              <section className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-warm-700">
                    Section 03
                  </p>
                  <h2 className={sectionHeadingClass}>
                    How Information May Be Used
                  </h2>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                  <ul className="space-y-4">
                    {[
                      'Review and process programme applications.',
                      'Manage enrolment and learner accounts.',
                      'Provide access to learning materials and academic activities.',
                      'Record assessment outcomes and provide learner feedback.',
                      'Administer certificates and credential verification.',
                      'Communicate important programme and administrative updates.',
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* Section 4 */}
              <section className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-warm-700">
                    Section 04
                  </p>
                  <h2 className={sectionHeadingClass}>
                    Your Data Rights & Requests
                  </h2>
                  <p className="text-sm leading-7 text-slate-600">
                    Individuals may have rights concerning the personal
                    information held about them, subject to applicable
                    laws and circumstances.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 text-navy-900">
                      <UserCheck className="h-5 w-5" />
                    </div>
                    <h3 className="font-bold text-navy-900">
                      Requests you may be able to make
                    </h3>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      'Request access to your personal information.',
                      'Request correction of inaccurate information.',
                      'Request deletion where applicable.',
                      'Raise concerns about how information is processed.',
                    ].map((item) => (
                      <div
                        key={item}
                        className="rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-700"
                      >
                        {item}
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex items-start gap-3 border-t border-slate-100 pt-5">
                    <Scale className="mt-0.5 h-5 w-5 shrink-0 text-warm-700" />
                    <p className="text-xs leading-6 text-slate-500">
                      The final policy should specify the applicable
                      legal framework, identity-verification process,
                      response timelines and any lawful exceptions
                      relating to academic, audit or credential records.
                    </p>
                  </div>
                </div>
              </section>

              {/* Section 5 */}
              <section className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-warm-700">
                    Section 05
                  </p>
                  <h2 className={sectionHeadingClass}>
                    Information Security & Retention
                  </h2>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                      <Lock className="h-5 w-5" />
                    </div>
                    <div className="space-y-3">
                      <h3 className="font-bold text-navy-900">
                        Protecting personal information
                      </h3>
                      <p className="text-sm leading-7 text-slate-600">
                        Appropriate technical and organisational
                        safeguards should be applied to protect
                        personal information against unauthorised
                        access, loss, misuse or disclosure.
                      </p>
                      <p className="text-sm leading-7 text-slate-600">
                        Information should be retained only for as long
                        as necessary for its stated purpose or as
                        required by applicable legal and institutional
                        obligations.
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
                  <h2 className={sectionHeadingClass}>
                    Public Certificate Verification
                  </h2>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                  <p className="text-sm leading-7 text-slate-600">
                    Certificate verification should disclose only the
                    information necessary to confirm credential
                    authenticity. Private learner profiles, personal
                    contact information and assessment submissions
                    should not be exposed through public verification.
                  </p>

                  <Link
                    to="/verify-certificate"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-navy-900 hover:text-warm-700"
                  >
                    Visit Certificate Verification
                    <ArrowRight className="h-4 w-4" />
                  </Link>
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
                    Need assistance with a personal information request?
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
                    <Scale className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-bold text-navy-900">
                    Regulatory Alignment
                  </h3>
                </div>

                <p className="text-xs leading-6 text-slate-600">
                  The final notice should be reviewed against the
                  Nigeria Data Protection Act (NDPA) and other
                  applicable privacy requirements. Any UK GDPR
                  references should be included only where relevant
                  to the Academy's processing activities.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  Important
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  For questions about this notice or your information,
                  please contact the Academy through its official
                  contact channel.
                </p>
                <Link
                  to="/contact"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 hover:text-warm-700"
                >
                  Contact us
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
