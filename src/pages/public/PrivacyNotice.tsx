import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function PrivacyNoticePage() {
  return (
    <div className="space-y-12">
      <SEO title="Privacy notice" description="IDPPAG Academy privacy notice — how we collect and use personal data." />
      <MockIndicator message="Preview mode — Privacy notice is a draft placeholder; not final legal policy." />

      <section className="py-12">
        <div className="container px-4">
          <h1 className="text-2xl font-semibold text-slate-900 mb-6">Privacy notice</h1>
          <p className="text-sm text-slate-500 italic mb-6">
            Draft placeholder. Final legal policy must be approved before publication.
          </p>
          <div className="border border-slate-200 rounded-lg bg-slate-50 p-6 text-slate-600 leading-relaxed">
            <p>IDPPAG Academy collects personal data only as necessary to administer enrolment, programme delivery, assessment, and certification.</p>
            <p>We do not sell personal data. Retention, correction, and deletion requests are handled on request.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
