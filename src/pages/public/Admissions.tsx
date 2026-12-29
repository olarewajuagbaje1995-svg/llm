import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function AdmissionsPage() {
  return (
    <div className="space-y-12">
      <SEO title="Admissions" description="Admissions to IDPPAG Academy programmes — enrolment and entry requirements." />
      <MockIndicator message="Preview mode — Admissions content is static; no backend is connected." />

      <section className="py-12">
        <div className="container px-4">
          <h1 className="text-2xl font-semibold text-slate-900 mb-6">Admissions</h1>
          <p className="text-slate-600 leading-relaxed mb-4">
            Apply to join an upcoming cohort. Entry requirements vary by programme; see the
            individual programme page for details.
          </p>
          <div className="border border-slate-200 rounded-lg bg-slate-50 p-6">
            <h3 className="font-semibold text-slate-900 mb-2">Coming soon</h3>
            <p className="text-sm text-slate-600">Online applications open for the next cohort.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
