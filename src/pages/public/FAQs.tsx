import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function FAQsPage() {
  const FAQS = [
    {
      q: 'What programmes does IDPPAG Academy offer?',
      a: 'Data Protection & Privacy, AI Governance, and Cybersecurity & GRC.',
    },
    {
      q: 'How long are the programmes?',
      a: 'Programmes run between 8 and 10 weeks, depending on the course.',
    },
    {
      q: 'Is there a certificate on completion?',
      a: 'Yes — successful learners receive a badge and certificate.',
    },
    {
      q: 'How do I apply?',
      a: 'Visit the Admissions page to apply for an upcoming cohort.',
    },
  ]

  return (
    <div className="space-y-12">
      <SEO title="FAQs" description="Frequently asked questions about IDPPAG Academy programmes and admissions." />
      <MockIndicator message="Preview mode — FAQs content is static; no backend is connected." />

      <section className="py-12">
        <div className="container px-4">
          <h1 className="text-2xl font-semibold text-slate-900 mb-6">Frequently asked questions</h1>
          <div className="space-y-3">
            {FAQS.map((item, i) => (
              <div key={i} className="border border-slate-200 rounded-lg">
                <button
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-slate-900 font-medium hover:bg-slate-50"
                  aria-expanded={false}
                  aria-controls={`faq-${i}`}
                >
                  {item.q}
                  <span className="text-slate-400">▾</span>
                </button>
                <div id={`faq-${i}`} className="px-4 pb-4 text-slate-600 text-sm hidden">
                  {item.a}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
