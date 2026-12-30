
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpenCheck,
  CalendarClock,
  FileText,
  Lock,
  Scale,
  ShieldCheck,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { PageHeader, PageLayout } from '@/components/layouts'

const TERMS_SECTIONS = [
  {
    code: '01',
    icon: BookOpenCheck,
    title: 'Acceptance & Platform Scope',
    body:
      'Use of the IDPPAG Academy website and learning platform is subject to the applicable terms and conditions. By accessing or using the platform, you agree to comply with these terms and all applicable laws. The public website, student portal, and administrative portal have different access permissions. Users must not attempt to access restricted areas, share login credentials, or use another person’s account without authorisation.',
  },
  {
    code: '02',
    icon: CalendarClock,
    title: 'Admissions, Enrolment & Programme Access',
    body:
      'Creating an account or submitting a programme application does not automatically constitute admission or active enrolment. Admission and access to programme materials are subject to the applicable application, selection, payment, and enrolment requirements communicated by the Academy. Programme schedules, learning activities, submission requirements, and deadlines will be communicated to enrolled learners. Any changes or approved extensions will be communicated through the appropriate Academy channels.',
  },
  {
    code: '03',
    icon: Award,
    title: 'Assessments, Academic Integrity & Credentials',
    body:
      'Learners are expected to submit work that reflects their own understanding and effort. Plagiarism, impersonation, falsification of evidence, unauthorised collaboration, and other forms of academic misconduct are not permitted. Assessment requirements and marking criteria will be communicated as part of the relevant programme. Certificates, badges, and other credentials are subject to the applicable completion and verification requirements. Participation alone does not guarantee certification.',
  },
  {
    code: '04',
    icon: Lock,
    title: 'Intellectual Property & Acceptable Use',
    body:
      'Unless otherwise stated, Academy course materials, learning resources, assessment rubrics, branding, and original platform content belong to IDPPAG Academy or their respective rights holders. Users may access these materials for authorised educational purposes but must not reproduce, redistribute, sell, publish, or commercially exploit them without appropriate permission. Users must not interfere with platform operations, attempt unauthorised access, or misuse information obtained through the platform.',
  },
  {
    code: '05',
    icon: ShieldCheck,
    title: 'Account Security & Platform Availability',
    body:
      'Users are responsible for maintaining the confidentiality of their account credentials and for activities carried out through their accounts. Suspected unauthorised access, compromised credentials, or security concerns should be reported to the Academy promptly. The Academy will take reasonable steps to maintain platform availability and protect its systems, but uninterrupted access cannot be guaranteed. Maintenance, technical issues, and circumstances outside the Academy’s reasonable control may affect service availability.',
  },
  {
    code: '06',
    icon: Scale,
    title: 'Suspension, Changes & Applicable Policies',
    body:
      'The Academy may restrict or suspend platform access where there is reasonable cause to address security concerns, suspected misuse, academic misconduct, or breaches of these terms, subject to applicable procedures and obligations. These terms should be read alongside the Academy’s Privacy Notice, Cookie Notice, and Refund Policy. Material changes will be communicated through appropriate channels. The applicable legal framework and dispute-resolution arrangements must be specified in the final approved version of this document.',
  },
]

const LEGAL_LINKS = [
  { to: '/privacy-notice', label: 'Privacy Notice' },
  { to: '/cookie-notice', label: 'Cookie Notice' },
  { to: '/refund-policy', label: 'Refund Policy' },
  { to: '/verify-certificate', label: 'Certificate Verification' },
]

export function TermsPage() {
  return (
    <div className="min-h-screen bg-background pb-20 text-slate-900">
      <SEO
        title="Terms of Use | IDPPAG Academy"
        description="Read the IDPPAG Academy terms of use covering platform access, admissions, enrolment, academic integrity, intellectual property, and account security."
      />

      <PageLayout>
        <PageHeader
          eyebrow="Governance & Legal"
          title="Terms of Use"
          description="The conditions governing access to IDPPAG Academy, programme participation, platform usage, academic conduct, and learning credentials."
          actions={
            <Link to="/">
              <Button
                size="sm"
                variant="outline"
                className="gap-2 border-slate-300 text-navy-900 hover:border-gold-500 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          }
        />

        <div className="space-y-9 pt-8">
          <MockIndicator message="Preview mode — These terms are a working draft and require legal review and approval before publication." />

          {/* Introduction */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                <Scale className="h-6 w-6" />
              </div>

              <div className="max-w-3xl space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700">
                  Important information
                </p>

                <h2 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
                  Using the Academy platform
                </h2>

                <p className="text-sm leading-7 text-slate-600 sm:text-base">
                  These terms explain the responsibilities and expectations
                  associated with using the IDPPAG Academy website and learning
                  platform. Please read them carefully before registering,
                  applying for a programme, or accessing learning materials.
                </p>
              </div>
            </div>
          </section>

          {/* Draft notice */}
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />

            <div className="space-y-1">
              <h2 className="text-sm font-bold text-amber-900">
                Draft document — Legal approval required
              </h2>

              <p className="text-sm leading-6 text-amber-900/80">
                This document is provided for website preview purposes. It
                should not be treated as the Academy’s final legal agreement
                until reviewed, completed, and formally approved.
              </p>
            </div>
          </div>

          {/* Main content */}
          <section className="grid items-start gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-8">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700">
                  Terms and conditions
                </p>

                <h2 className="text-2xl font-bold tracking-tight text-navy-900">
                  Platform usage and responsibilities
                </h2>

                <p className="text-sm leading-6 text-slate-500">
                  The following clauses outline the principal areas covered
                  by the Academy’s terms of use.
                </p>
              </div>

              <div className="space-y-4">
                {TERMS_SECTIONS.map((section) => {
                  const Icon = section.icon

                  return (
                    <article
                      key={section.code}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                          <Icon className="h-5 w-5" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-3">
                          <div className="space-y-1">
                            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold-700">
                              Clause {section.code}
                            </p>

                            <h3 className="text-lg font-bold leading-snug text-navy-900 sm:text-xl">
                              {section.title}
                            </h3>
                          </div>

                          <p className="text-sm leading-7 text-slate-600 sm:text-base">
                            {section.body}
                          </p>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>

              {/* Closing note */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
                <h3 className="font-bold text-navy-900">
                  Questions about these terms?
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  If you need clarification about platform access, programme
                  participation, or your responsibilities as a learner,
                  please contact the Academy.
                </p>

                <Link
                  to="/contact"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:text-gold-700"
                >
                  Contact the Academy
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5 lg:col-span-4">
              <div className="rounded-2xl bg-navy-900 p-6 text-white">
                <div className="flex items-center gap-3 border-b border-white/15 pb-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500/15 text-gold-300">
                    <FileText className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-gold-300">
                      Academy policies
                    </p>

                    <h2 className="font-bold">Related documents</h2>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  {LEGAL_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/5 px-3.5 py-3 text-sm text-slate-100 transition-colors hover:border-gold-500/50 hover:text-gold-300"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </Link>
                  ))}
                </div>

                <Link to="/contact" className="mt-5 block">
                  <Button className="w-full justify-center bg-gold-500 font-semibold text-navy-900 hover:bg-[#DCC47F]">
                    Contact the Academy
                  </Button>
                </Link>
              </div>

              {/* Policy updates */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-navy-900">
                    <CalendarClock className="h-4 w-4" />
                  </div>

                  <h3 className="font-bold text-navy-900">
                    Policy updates
                  </h3>
                </div>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Please revisit this page periodically to stay informed
                  about updates to the Academy’s terms and conditions.
                </p>
              </div>

              {/* Academic integrity */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-gold-700" />
                  <h3 className="text-sm font-bold text-navy-900">
                    Academic responsibility
                  </h3>
                </div>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Learners are expected to uphold honesty, originality,
                  professional conduct, and respect for intellectual property
                  throughout their studies.
                </p>
              </div>
            </aside>
          </section>
        </div>
      </PageLayout>
    </div>
  )
}
