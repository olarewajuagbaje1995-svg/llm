import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function TermsPage() {
  return (
    <div className="space-y-12">
      <SEO title="Terms" description="IDPPAG Academy terms of use." />
      <MockIndicator message="Preview mode — Terms are a draft placeholder; not final legal policy." />

      <section className="py-12">
        <div className="container px-4">
          <h1 className="text-2xl font-semibold text-slate-900 mb-6">Terms of use</h1>
          <p className="text-sm text-slate-500 italic mb-6">
            Draft placeholder. Final legal policy must be approved before publication.
          </p>
          <div className="border border-slate-200 rounded-lg bg-slate-50 p-6 text-slate-600 leading-relaxed">
            <p>Use of the IDPPAG Academy website and learning platform is subject to these terms of use.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
