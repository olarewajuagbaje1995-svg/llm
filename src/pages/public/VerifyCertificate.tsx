
import { useState, type FormEvent, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  FileCheck2,
  Info,
  QrCode,
  Search,
  ShieldCheck,
} from 'lucide-react'

import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Input } from '@/components/ui/Input'

interface LookupResult {
  serial: string
  message: string
}

const VERIFICATION_RULES = [
  {
    icon: BadgeCheck,
    number: '01',
    title: 'Controlled Issuance',
    copy: 'The planned register is intended to record credentials after the Academy confirms that its applicable programme requirements have been met.',
  },
  {
    icon: QrCode,
    number: '02',
    title: 'Serial & QR Reference',
    copy: 'The verification service is designed to support certificate checks using a unique serial number or QR reference.',
  },
  {
    icon: ShieldCheck,
    number: '03',
    title: 'Privacy-Conscious Checks',
    copy: 'Public verification should display only the information needed to confirm a credential, without exposing private learner records.',
  },
]

const primaryLinkStyle =
  'inline-flex items-center justify-center gap-2 bg-[#101D35] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#263750]'

const outlineLinkStyle =
  'inline-flex items-center justify-center gap-2 border border-[#101D35] px-5 py-3 text-sm font-semibold text-[#101D35] transition-colors hover:bg-[#101D35] hover:text-white'

export function VerifyCertificatePage() {
  const [serial, setSerial] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState<LookupResult | null>(null)

  const handleVerify = (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setResult(null)

    const cleaned = serial.trim().toUpperCase()

    if (!cleaned) {
      setError('Enter a certificate serial number to continue.')
      return
    }

    if (!/^[A-Z0-9-]{6,40}$/.test(cleaned)) {
      setError(
        'Enter a valid serial containing 6–40 letters, numbers, or hyphens.',
      )
      return
    }

    setResult({
      serial: cleaned,
      message:
        'The public verification register is not connected yet. This preview cannot confirm whether this certificate exists, is valid, or has been withdrawn.',
    })
  }

  const handleSerialChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSerial(e.target.value.toUpperCase())
    setError('')
    setResult(null)
  }

  return (
    <main className="overflow-x-clip bg-white text-[#152238]">
      <SEO
        title="Verify Certificate | IDPPAG Academy"
        description="Check an IDPPAG Academy certificate using its unique serial number or QR credential reference."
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
              Public Credential Register
            </p>

            <h1 className="mt-5 max-w-3xl font-serif text-4xl leading-[1.12] text-[#101D35] sm:text-5xl lg:text-6xl">
              Verify a Certificate.
              <span className="mt-2 block text-[#A78332]">
                Confirm professional credentials.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
              Use the certificate serial number to check a credential. The
              public verification register is currently being prepared.
            </p>

            <div className="mt-8">
              <Link to="/" className={outlineLinkStyle}>
                <ArrowRight className="h-4 w-4 rotate-180" />
                Back to Home
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="border border-[#DDD6C8] bg-white p-6 sm:p-7">
              <div className="flex items-center justify-between border-b border-[#E8E4DC] pb-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#9A792B]">
                    Credential assurance
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-[#101D35]">
                    Trust through verification
                  </h2>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#101D35] text-[#DCC47F]">
                  <ShieldCheck className="h-6 w-6" />
                </div>
              </div>

              <p className="mt-5 text-sm leading-7 text-slate-600">
                A credential register helps employers and institutions
                establish confidence in qualifications issued by the Academy.
              </p>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3">
                  <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#A78332]" />
                  <div>
                    <p className="text-sm font-semibold text-[#101D35]">
                      Credential authenticity
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Confirm credentials through an official register.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-[#A78332]" />
                  <div>
                    <p className="text-sm font-semibold text-[#101D35]">
                      Digital references
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Support serial and QR-based verification.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VERIFICATION CONTENT */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        <div className="mb-8">
          <MockIndicator message="Preview mode — live certificate verification is not yet connected." />
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* MAIN COLUMN */}
          <div className="space-y-16 lg:col-span-8">
            {/* LOOKUP */}
            <section>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A792B]">
                Certificate Lookup
              </p>

              <h2 className="mt-4 font-serif text-3xl text-[#101D35] sm:text-4xl">
                Check a credential reference
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                Enter the unique serial number printed on an IDPPAG Academy
                certificate to begin the verification process.
              </p>

              <div className="mt-8 border border-[#E1E5EA] bg-white">
                <div className="flex items-center gap-4 border-b border-[#E8E4DC] bg-[#F8F7F3] px-5 py-5 sm:px-7">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#101D35] text-[#DCC47F]">
                    <Award className="h-6 w-6" />
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9A792B]">
                      Public register
                    </p>
                    <h3 className="mt-1 font-serif text-xl text-[#101D35]">
                      Certificate serial lookup
                    </h3>
                  </div>
                </div>

                <div className="space-y-6 p-5 sm:p-7">
                  <form
                    onSubmit={handleVerify}
                    noValidate
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <label
                        htmlFor="certificate-serial"
                        className="text-sm font-semibold text-[#101D35]"
                      >
                        Certificate serial number
                      </label>

                      <p className="text-sm leading-6 text-slate-500">
                        Enter the unique serial printed on your certificate.
                      </p>

                      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                        <div className="relative min-w-0 flex-1">
                          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                          <Input
                            id="certificate-serial"
                            value={serial}
                            onChange={handleSerialChange}
                            placeholder="e.g. IDPPAG-2026-NDPA-0041"
                            aria-label="Certificate serial number"
                            aria-invalid={Boolean(error)}
                            className="h-12 rounded-none border-slate-300 bg-white pl-10 font-mono text-sm uppercase focus:border-[#C6A34A] focus:ring-[#C6A34A]"
                          />
                        </div>

                        <button
                          type="submit"
                          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 bg-[#101D35] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#263750]"
                        >
                          <Search className="h-4 w-4" />
                          Check serial
                        </button>
                      </div>
                    </div>
                  </form>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <p>{error}</p>
                    </div>
                  )}

                  {result ? (
                    <div
                      role="status"
                      aria-live="polite"
                      className="border border-amber-200 bg-[#FBF8EF] p-5"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#806321]">
                            Submitted serial
                          </p>

                          <p className="mt-2 break-all font-mono text-sm font-bold text-[#101D35]">
                            {result.serial}
                          </p>
                        </div>

                        <span className="inline-flex w-fit items-center gap-2 border border-amber-200 bg-white px-3 py-2 text-xs font-semibold text-amber-800">
                          <Info className="h-4 w-4" />
                          Register unavailable
                        </span>
                      </div>

                      <div className="mt-5 border-t border-amber-200 pt-4">
                        <p className="text-sm leading-7 text-slate-700">
                          {result.message}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3 border border-[#E1E5EA] bg-[#F7F8FA] p-4">
                      <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#263750]" />
                      <p className="text-sm leading-7 text-slate-600">
                        Live verification will become available once the
                        certificate register and its verification service have
                        been connected.
                      </p>
                    </div>
                  )}

                  <div className="border-t border-[#E8E4DC] pt-5">
                    <p className="text-xs leading-6 text-slate-500">
                      This page currently validates the serial number format
                      only. It does not access certificate records or make
                      authenticity decisions.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* VERIFICATION PRINCIPLES */}
            <section>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A792B]">
                Verification principles
              </p>

              <h2 className="mt-4 font-serif text-3xl text-[#101D35] sm:text-4xl">
                How the register is intended to work
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
                The planned verification process is built around controlled
                credential issuance, accessible references and responsible
                handling of learner information.
              </p>

              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {VERIFICATION_RULES.map(
                  ({ icon: Icon, number, title, copy }) => (
                    <article
                      key={title}
                      className="border border-[#E1E5EA] bg-white p-6 transition-colors hover:border-[#C6A34A]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center bg-[#F5F3EE] text-[#A78332]">
                          <Icon className="h-5 w-5" />
                        </div>

                        <span className="font-mono text-sm text-slate-400">
                          {number}
                        </span>
                      </div>

                      <h3 className="mt-6 font-serif text-xl text-[#101D35]">
                        {title}
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        {copy}
                      </p>
                    </article>
                  ),
                )}
              </div>
            </section>
          </div>

          {/* SUPPORTING INFORMATION */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="border border-[#E1E5EA] bg-white">
              <div className="bg-[#101D35] p-6 text-white">
                <div className="flex h-11 w-11 items-center justify-center bg-white/10 text-[#DCC47F]">
                  <FileCheck2 className="h-5 w-5" />
                </div>

                <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#DCC47F]">
                  Credential support
                </p>

                <h2 className="mt-2 font-serif text-2xl">
                  Need assistance?
                </h2>
              </div>

              <div className="space-y-5 p-6">
                <p className="text-sm leading-7 text-slate-600">
                  If you need help with an IDPPAG Academy certificate, contact
                  the Academy team for guidance on the appropriate
                  verification process.
                </p>

                <div className="space-y-3">
                  <Link
                    to="/contact"
                    className={`${primaryLinkStyle} w-full`}
                  >
                    Contact the Academy
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <Link
                    to="/how-it-works"
                    className={`${outlineLinkStyle} w-full`}
                  >
                    Explore how it works
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="border border-[#E1E5EA] bg-[#F5F3EE] p-6">
              <div className="flex h-11 w-11 items-center justify-center bg-[#101D35] text-[#DCC47F]">
                <ShieldCheck className="h-5 w-5" />
              </div>

              <h3 className="mt-5 font-serif text-xl text-[#101D35]">
                Protect your information
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                Use the certificate serial number for enquiries. Avoid sharing
                passwords, private account details, or confidential learner
                records through public channels.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="bg-[#F5F3EE]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A792B]">
                IDPPAG Academy
              </p>

              <h2 className="mt-4 font-serif text-3xl leading-tight text-[#101D35] sm:text-4xl">
                Learn with purpose. Demonstrate your competence.
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                Explore our specialist programmes and discover how applied
                learning supports professional development.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link to="/programmes" className={primaryLinkStyle}>
                Explore programmes
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link to="/contact" className={outlineLinkStyle}>
                Speak with our team
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default VerifyCertificatePage
