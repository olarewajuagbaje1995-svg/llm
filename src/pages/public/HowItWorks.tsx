import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function HowItWorksPage() {
  return (
    <div className="space-y-12">
      <SEO title="How It Works" description="How IDPPAG Academy programmes work — from enrolment to certification." />
      <MockIndicator message="Preview mode — How It Works content is static; no backend is connected." />

      <section className="py-12">
        <div className="container px-4">
          <h1 className="text-2xl font-semibold text-slate-900 mb-6">How it works</h1>
          <ol className="max-w-2xl space-y-6 text-slate-600 leading-relaxed list-decimal list-inside">
            <li>Choose a programme in data protection, AI governance, or cybersecurity.</li>
            <li>Complete admissions and enrolment for your chosen cohort.</li>
            <li>Work through modules, lessons, and activities at your own pace.</li>
            <li>Attempt module assessments and the final project.</li>
            <li>Receive your badge and certificate upon successful completion.</li>
          </ol>
        </div>
      </section>
    </div>
  )
}
