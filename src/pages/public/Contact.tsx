
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  Mail,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Input, Textarea } from '@/components/ui/Input'
import { Alert } from '@/components/ui/Badge'
import { supabase, isSupabaseReady } from '@/lib/supabase'

type EnquiryTopic =
  | 'Admissions & Cohorts'
  | 'Institutional Partnerships'
  | 'Certificate Verification'
  | 'Student / Technical Support'

const TOPICS: EnquiryTopic[] = [
  'Admissions & Cohorts',
  'Institutional Partnerships',
  'Certificate Verification',
  'Student / Technical Support',
]

export function ContactPage() {
  const [topic, setTopic] = useState<EnquiryTopic>('Admissions & Cohorts')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  })

  const [errors, setErrors] = useState<{
    name?: string
    email?: string
    message?: string
  }>({})

  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitNote, setSubmitNote] = useState('')

  const validate = () => {
    const next: {
      name?: string
      email?: string
      message?: string
    } = {}

    if (!formData.name.trim()) {
      next.name = 'Name is required'
    }

    if (!formData.email.trim()) {
      next.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      next.email = 'Enter a valid email address'
    }

    if (!formData.message.trim()) {
      next.message = 'Message is required'
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    setSubmitting(true)
    setSubmitNote('')

    try {
      if (isSupabaseReady && supabase) {
        const { error } = await (supabase as any)
          .from('contact_enquiries')
          .insert({
            topic,
            full_name: formData.name.trim(),
            email: formData.email.trim(),
            message: formData.message.trim(),
          })

        if (error) {
          setSubmitNote(
            'We could not confirm that your enquiry was saved. Please try again later.'
          )
          return
        }

        setSubmitNote(
          'Your enquiry has been recorded. Our admissions and support desk will respond.'
        )
      } else {
        await new Promise((resolve) => setTimeout(resolve, 600))

        setSubmitNote(
          'This is a preview submission. Your message has not been sent to the academy.'
        )
      }

      setSubmitted(true)
    } catch {
      setSubmitNote(
        'Something went wrong while submitting your enquiry. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setSubmitted(false)
    setFormData({
      name: '',
      email: '',
      message: '',
    })
    setErrors({})
    setTopic('Admissions & Cohorts')
    setSubmitNote('')
  }

  return (
    <main className="overflow-x-clip bg-white text-[#152238]">
      <SEO
        title="Contact Us | IDPPAG Academy"
        description="Contact IDPPAG Academy for enquiries about programmes, admissions, partnerships, certificate verification and student support."
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#F5F3EE]">
        <div className="absolute right-0 top-0 hidden h-full w-[38%] bg-[#EAE5D9] lg:block" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-24">
          <div className="max-w-2xl">
            <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#9A792B]">
              <span className="h-px w-8 bg-[#C6A34A]" />
              Contact & Institutional Desk
            </p>

            <h1 className="max-w-2xl font-serif text-4xl leading-[1.12] tracking-tight text-[#101D35] sm:text-5xl lg:text-[3.7rem]">
              Speak with
              <span className="block">IDPPAG Academy.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Have a question about admissions, our training programmes,
              institutional partnerships or student support? We are here to
              provide the information and guidance you need.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#contact-form"
                className="inline-flex h-12 items-center justify-center gap-2 bg-[#101D35] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1B3154]"
              >
                Send an enquiry
                <ArrowRight className="h-4 w-4" />
              </a>

              <Link
                to="/faqs"
                className="inline-flex h-12 items-center justify-center border border-[#C9C4B8] bg-transparent px-6 text-sm font-semibold text-[#101D35] transition-colors hover:border-[#101D35] hover:bg-white"
              >
                Visit FAQs
              </Link>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="relative ml-auto max-w-md border border-[#D8D1C3] bg-white p-8 shadow-[0_18px_50px_rgba(16,29,53,0.07)]">
              <div className="flex h-12 w-12 items-center justify-center bg-[#F5F1E7] text-[#9A792B]">
                <MessageSquare className="h-5 w-5" />
              </div>

              <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
                We are ready to assist
              </p>

              <h2 className="mt-3 font-serif text-2xl leading-snug text-[#101D35]">
                The right information makes the next step easier.
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-600">
                Contact the appropriate desk for clear guidance on your
                programme, application, certificate or institutional enquiry.
              </p>

              <div className="mt-7 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center bg-[#F5F3EE] text-[#9A792B]">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#101D35]">
                      Expected response
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      1–2 business days (WAT)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact content */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
            Get in touch
          </p>

          <h2 className="mt-3 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
            How can we help you?
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
            Select the area that best describes your enquiry and send us a
            message. Providing the right details will help us direct your
            request appropriately.
          </p>
        </div>

        <MockIndicator message="Preview mode — Contact submissions are simulated unless the Supabase contact_enquiries table is configured." />

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Contact form */}
          <div id="contact-form" className="lg:col-span-7">
            <div className="border border-slate-200 bg-white">
              <div className="h-1 w-full bg-[#C6A34A]" />

              <div className="p-6 sm:p-8 lg:p-9">
                {submitted ? (
                  <div className="space-y-6 py-3">
                    <div className="flex h-14 w-14 items-center justify-center bg-emerald-50 text-emerald-700">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A792B]">
                        Submission status
                      </p>

                      <h2 className="mt-2 font-serif text-2xl text-[#101D35] sm:text-3xl">
                        Thank you for contacting us.
                      </h2>

                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        Your enquiry process is complete. Please keep the
                        information below for your reference.
                      </p>
                    </div>

                    <Alert variant="success" title="Enquiry received" />

                    <div className="border border-slate-200 bg-[#F7F8FA] p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A792B]">
                        Enquiry category
                      </p>

                      <p className="mt-2 text-sm font-semibold text-[#101D35]">
                        {topic}
                      </p>

                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        {submitNote}
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={resetForm}
                        className="inline-flex h-12 items-center justify-center gap-2 bg-[#101D35] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1B3154]"
                      >
                        Send another message
                        <ArrowRight className="h-4 w-4" />
                      </button>

                      <Link
                        to="/programmes"
                        className="inline-flex h-12 items-center justify-center border border-slate-300 px-6 text-sm font-semibold text-[#101D35] transition-colors hover:border-[#101D35] hover:bg-[#F7F8FA]"
                      >
                        Browse programmes
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {/* Form heading */}
                    <div className="border-b border-slate-100 pb-6">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A792B]">
                        Send an enquiry
                      </p>

                      <h2 className="mt-2 font-serif text-2xl text-[#101D35] sm:text-3xl">
                        Tell us what you need.
                      </h2>

                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        Complete the form below. Our team will use your
                        information to understand and direct your enquiry.
                      </p>
                    </div>

                    {/* Enquiry topic */}
                    <div className="space-y-4">
                      <label className="block text-sm font-semibold text-[#101D35]">
                        What is your enquiry about?
                      </label>

                      <div className="grid gap-3 sm:grid-cols-2">
                        {TOPICS.map((item) => {
                          const active = topic === item

                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setTopic(item)}
                              aria-pressed={active}
                              className={`flex min-h-[54px] items-center border px-4 py-3 text-left text-sm font-medium transition-colors ${
                                active
                                  ? 'border-[#101D35] bg-[#101D35] text-white'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#C6A34A] hover:bg-[#FAF9F6]'
                              }`}
                            >
                              <span
                                className={`mr-3 h-2 w-2 shrink-0 ${
                                  active ? 'bg-[#DCC47F]' : 'bg-slate-300'
                                }`}
                              />
                              {item}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Form fields */}
                    <form
                      onSubmit={handleSubmit}
                      className="space-y-6"
                      noValidate
                    >
                      <Input
                        label="Full name"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            name: e.target.value,
                          })
                        }
                        error={errors.name}
                        required
                      />

                      <Input
                        label="Email address"
                        type="email"
                        placeholder="Enter your email address"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            email: e.target.value,
                          })
                        }
                        error={errors.email}
                        required
                      />

                      <Textarea
                        label="Your message"
                        placeholder="Tell us how we can assist you..."
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            message: e.target.value,
                          })
                        }
                        error={errors.message}
                        required
                      />

                      <div className="border-t border-slate-100 pt-6">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex h-13 w-full items-center justify-center gap-2 bg-[#C6A34A] px-6 py-3 text-sm font-bold text-[#101D35] transition-colors hover:bg-[#DCC47F] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {submitting ? 'Sending enquiry...' : 'Send enquiry'}

                          {!submitting && (
                            <ArrowRight className="h-4 w-4" />
                          )}
                        </button>

                        <p className="mt-4 text-center text-xs leading-6 text-slate-500">
                          Please provide a valid email address so we can
                          respond to your enquiry.
                        </p>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Contact information */}
          <aside className="space-y-6 lg:col-span-5">
            {/* Academy channels */}
            <div className="bg-[#101D35] text-white">
              <div className="p-6 sm:p-8">
                <div className="flex items-center gap-4 border-b border-white/10 pb-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-white/10 text-[#DCC47F]">
                    <MessageSquare className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DCC47F]">
                      Academy Support
                    </p>

                    <h3 className="mt-1 font-serif text-xl text-white">
                      Contact information
                    </h3>
                  </div>
                </div>

                <div className="space-y-7 py-7">
                  <div className="flex items-start gap-4">
                    <Mail className="mt-1 h-4 w-4 shrink-0 text-[#DCC47F]" />

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">
                        Admissions & General Enquiries
                      </p>

                      <a
                        href="mailto:admissions@idppag-academy.org"
                        className="mt-2 block break-all text-sm text-slate-300 transition-colors hover:text-[#DCC47F]"
                      >
                        admissions@idppag-academy.org
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Building2 className="mt-1 h-4 w-4 shrink-0 text-[#DCC47F]" />

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">
                        Institutional Partnerships
                      </p>

                      <a
                        href="mailto:partnerships@idppag-academy.org"
                        className="mt-2 block break-all text-sm text-slate-300 transition-colors hover:text-[#DCC47F]"
                      >
                        partnerships@idppag-academy.org
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Clock className="mt-1 h-4 w-4 shrink-0 text-[#DCC47F]" />

                    <div>
                      <p className="text-sm font-semibold text-white">
                        Response time
                      </p>

                      <p className="mt-2 text-sm text-slate-300">
                        1–2 business days (WAT)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Portal shortcuts */}
                <div className="border border-white/10 bg-white/[0.04] p-5">
                  <div className="flex items-center gap-3 text-sm font-semibold text-[#DCC47F]">
                    <ShieldCheck className="h-4 w-4" />
                    Portal shortcuts
                  </div>

                  <div className="mt-5 divide-y divide-white/10">
                    <Link
                      to="/verify-certificate"
                      className="flex items-center justify-between py-3 text-sm text-slate-200 transition-colors hover:text-[#DCC47F]"
                    >
                      Verify a certificate
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    <Link
                      to="/login"
                      className="flex items-center justify-between py-3 text-sm text-slate-200 transition-colors hover:text-[#DCC47F]"
                    >
                      Student portal login
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    <Link
                      to="/admin/login"
                      className="flex items-center justify-between py-3 text-sm text-slate-200 transition-colors hover:text-[#DCC47F]"
                    >
                      Administration portal
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Helpful information */}
            <div className="border border-slate-200 bg-[#F7F8FA] p-6 sm:p-7">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#F0EBDD] text-[#9A792B]">
                  <GraduationCap className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="font-serif text-lg text-[#101D35]">
                    Before you contact us
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Helpful information for quicker assistance.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A78332]" />

                  <p className="text-sm leading-6 text-slate-600">
                    Check our FAQs for cohort duration, extension and
                    reassessment information.
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#A78332]" />

                  <p className="text-sm leading-6 text-slate-600">
                    Include your certificate serial ID when asking about
                    credential verification.
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-5">
                <Link
                  to="/faqs"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#101D35] transition-colors hover:text-[#9A792B]"
                >
                  Visit frequently asked questions
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Closing section */}
      <section className="bg-[#F5F3EE]">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-14 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10 lg:py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A792B]">
              Continue exploring
            </p>

            <h2 className="mt-3 font-serif text-2xl leading-tight text-[#101D35] sm:text-3xl">
              Find the programme that moves you forward.
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Explore the Academy's professional learning pathways and
              discover the right place to begin.
            </p>
          </div>

          <Link
            to="/programmes"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 bg-[#101D35] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1B3154]"
          >
            Explore programmes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  )
}

export default ContactPage
