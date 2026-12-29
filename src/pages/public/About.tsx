import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function AboutPage() {
  return (
    <div className="space-y-12">
      <SEO title="About" description="About IDPPAG Academy — professional education in Data Protection & Privacy, AI Governance, and Cybersecurity & GRC." />
      <MockIndicator message="Preview mode — About page content is static; no backend is connected." />

      <section className="py-12">
        <div className="container px-4">
          <h1 className="text-2xl font-semibold text-slate-900 mb-6">About IDPPAG Academy</h1>
          <p className="text-slate-600 leading-relaxed mb-4">
            IDPPAG Academy (IDPPAG LEARN) provides professional education in data protection,
            AI governance, and cybersecurity for practitioners across Africa and beyond.
          </p>
          <p className="text-slate-600 leading-relaxed">
            Our programmes are designed for professionals who need practical, grounded knowledge
            of the regulatory and technical frameworks shaping digital trust.
          </p>
        </div>
      </section>
    </div>
  )
}
