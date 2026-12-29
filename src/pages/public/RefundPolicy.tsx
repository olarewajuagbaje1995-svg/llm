import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function RefundPolicyPage() {
  return (
    <div className="space-y-12">
      <SEO title="Refund policy" description="IDPPAG Academy refund policy." />
      <MockIndicator message="Preview mode — Refund policy is a draft placeholder; not final legal policy." />

      <section className="py-12">
        <div className="container px-4">
          <h1 className="text-2xl font-semibold text-slate-900 mb-6">Refund policy</h1>
          <p className="text-sm text-slate-500 italic mb-6">
            Draft placeholder. Final financial policy must be approved before publication.
          </p>
          <div className="border border-slate-200 rounded-lg bg-slate-50 p-6 text-slate-600 leading-relaxed">
            <p>Refund, access suspension, and cancellation terms are determined by programme and cohort. Contact us for details.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
