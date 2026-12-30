
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Cookie,
  FileText,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { PageHeader, SectionHeading, PageLayout } from '@/components/layouts'

const COOKIE_CATEGORIES = [
  {
    name: 'Strictly Necessary / Session',
    status: 'Always Active',
    purpose:
      'Maintains authenticated Student and Admin sessions, CSRF protection, role-gate routing, and checkout state.',
    retention: 'Session / up to auth token expiry',
  },
  {
    name: 'Security & Integrity',
    status: 'Always Active',
    purpose:
      'Supports rate limiting, abuse prevention, audit logging, and webhook/payment verification flows.',
    retention: 'Session to short-lived security window',
  },
  {
    name: 'Functional Preferences',
    status: 'Consent / Preference',
    purpose:
      'Remembers non-essential UI preferences such as dismissed preview banners or filter choices where enabled.',
    retention: 'Up to 12 months (or until cleared)',
  },
  {
    name: 'Analytics & Performance',
    status: 'Opt-In Only',
    purpose:
      'Aggregated page and diagnostic metrics used to improve reliability. Set only when explicitly permitted.',
    retention: 'Per approved analytics configuration',
  },
]

const LEGAL_LINKS = [
  { to: '/privacy-notice', label: 'Privacy Notice' },
  { to: '/terms', label: 'Terms of Use' },
  { to: '/refund-policy', label: 'Refund Policy' },
  { to: '/verify-certificate', label: 'Verify Certificate' },
]

export function CookieNoticePage() {
  return (
    <div className="min-h-screen bg-background pb-20 text-slate-900">
      <SEO
        title="Cookie Notice | IDPPAG Academy"
        description="Learn how IDPPAG Academy uses essential cookies, security technologies and consent-based analytics."
      />

      <PageLayout>
        <PageHeader
          eyebrow="Governance & Legal"
          title="Cookie Notice"
          description="Understand how cookies and similar browser technologies support your experience across the IDPPAG Academy website, Student Portal and Admin Portal."
          actions={
            <Link to="/">
              <Button
                size="sm"
                variant="outline"
                className="gap-2 border-slate-300 text-navy-900 hover:bg-slate-50"
              >
                <ArrowRight className="h-4 w-4 rotate-180" />
                Back to Home
              </Button>
            </Link>
          }
        />

        <section className="container mx-auto space-y-9 px-5 pt-8 sm:px-8 sm:pt-10 lg:px-10">

          <MockIndicator message="Preview mode — This cookie notice is a draft. Final legal wording and actual cookie practices must be verified and approved before publication." />

          {/* Draft Notice */}
          <div className="flex items-start gap-4 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </div>

            <div className="space-y-1">
              <h2 className="text-sm font-bold text-amber-900">
                Draft Policy — Approval Required
              </h2>
              <p className="text-sm leading-6 text-amber-800">
                This document is a draft policy and should be reviewed
                by the appropriate legal and institutional authorities
                before it is published as the official Cookie Notice.
              </p>
            </div>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-12">

            {/* Main Content */}
            <main className="space-y-9 lg:col-span-8">

              {/* Section 1 */}
              <section className="space-y-5">
                <SectionHeading
                  label="SECTION 01"
                  title="Overview & Consent Rule"
                />

                <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-gold-300">
                      <Cookie className="h-5 w-5" />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
                        Understanding cookies
                      </p>
                      <h3 className="text-lg font-bold text-navy-900">
                        How we use browser technologies
                      </h3>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base">
                    IDPPAG Academy uses cookies and similar browser
                    storage technologies to support website functionality,
                    maintain secure sessions and improve the user
                    experience across its digital platforms.
                  </p>

                  <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                    Non-essential analytics and performance technologies
                    should only be activated in accordance with the
                    applicable consent requirements and the Academy's
                    approved privacy practices.
                  </p>
                </article>
              </section>

              {/* Cookie Categories */}
              <section className="space-y-5">
                <SectionHeading
                  label="COOKIE CLASSIFICATION"
                  title="Types of Cookies We Use"
                  description="The following categories describe the intended purposes and retention periods of cookies used by the Academy."
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  {COOKIE_CATEGORIES.map((cat, index) => {
                    const essential =
                      cat.status === 'Always Active'

                    return (
                      <article
                        key={cat.name}
                        className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-navy-900">
                            {index === 0 ? (
                              <Lock className="h-5 w-5" />
                            ) : index === 1 ? (
                              <ShieldCheck className="h-5 w-5" />
                            ) : index === 2 ? (
                              <SlidersHorizontal className="h-5 w-5" />
                            ) : (
                              <FileText className="h-5 w-5" />
                            )}
                          </div>

                          <span
                            className={`rounded-md px-2.5 py-1 text-[10px] font-bold ${
                              essential
                                ? 'bg-navy-900 text-gold-300'
                                : cat.status === 'Opt-In Only'
                                  ? 'border border-gold-200 bg-gold-50 text-amber-900'
                                  : 'border border-slate-200 bg-slate-50 text-slate-700'
                            }`}
                          >
                            {cat.status}
                          </span>
                        </div>

                        <h3 className="mt-4 text-base font-bold leading-snug text-navy-900">
                          {cat.name}
                        </h3>

                        <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                          {cat.purpose}
                        </p>

                        <div className="mt-5 border-t border-slate-100 pt-4">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Retention period
                          </p>
                          <p className="mt-1 text-xs font-medium leading-5 text-slate-700">
                            {cat.retention}
                          </p>
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>

              {/* Section 2 */}
              <section className="space-y-5">
                <SectionHeading
                  label="SECTION 02"
                  title="Managing Browser Controls"
                />

                <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-navy-900">
                      <SlidersHorizontal className="h-5 w-5" />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
                        Your browser settings
                      </p>
                      <h3 className="text-lg font-bold text-navy-900">
                        Managing your preferences
                      </h3>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base">
                    You can inspect, block or clear cookies through
                    your browser settings, including Chrome, Edge,
                    Safari and Brave.
                  </p>

                  <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                    Disabling strictly necessary cookies may affect
                    essential services, including signing into the
                    Student Portal or Admin Portal and maintaining
                    secure sessions.
                  </p>

                  <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-navy-900">
                      Please note
                    </p>
                    <p className="mt-1 text-xs leading-6 text-slate-600">
                      Browser-level cookie controls do not necessarily
                      provide the same level of control as a dedicated
                      consent preference interface.
                    </p>
                  </div>
                </article>
              </section>

              {/* Section 3 */}
              <section className="space-y-5">
                <SectionHeading
                  label="SECTION 03"
                  title="Changes to This Notice"
                />

                <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                  <h3 className="text-lg font-bold text-navy-900">
                    Policy updates
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    IDPPAG Academy may review and update this notice
                    when its website technologies, security practices
                    or applicable legal requirements change.
                  </p>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Any approved changes should be reflected in the
                    published version of this notice.
                  </p>
                </article>
              </section>
            </main>

            {/* Right Sidebar */}
            <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">

              {/* Legal Navigation */}
              <div className="rounded-xl bg-navy-900 p-6 text-white shadow-sm">
                <div className="flex items-center gap-3 border-b border-white/10 pb-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-gold-300">
                    <ShieldCheck className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-300">
                      Governance
                    </p>
                    <h3 className="mt-1 text-base font-bold">
                      Related Policies
                    </h3>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  {LEGAL_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-3 text-sm text-slate-200 transition-colors hover:border-gold-500/40 hover:bg-white/10 hover:text-gold-300"
                    >
                      <span className="flex items-center gap-2">
                        <FileText className="h-4 w-4 shrink-0 text-gold-300" />
                        {item.label}
                      </span>

                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </Link>
                  ))}
                </div>

                <div className="mt-5 border-t border-white/10 pt-5">
                  <Link to="/contact">
                    <Button className="w-full gap-2 bg-gold-500 font-bold text-navy-900 hover:bg-[#E1C779]">
                      Contact the Academy
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Portal Security */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-navy-900">
                    <Lock className="h-5 w-5" />
                  </div>

                  <h3 className="text-sm font-bold text-navy-900">
                    Portal Security
                  </h3>
                </div>

                <p className="mt-4 text-sm leading-6 text-slate-600">
                  Public certificate verification is separate from
                  private student records and assessment submissions.
                </p>
              </div>

              {/* Helpful Note */}
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-gold-700">
                  Need assistance?
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Contact the Academy if you have questions about
                  its privacy or cookie practices.
                </p>

                <Link
                  to="/contact"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:text-gold-700"
                >
                  Get in touch
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </div>
        </section>
      </PageLayout>
    </div>
  )
}
