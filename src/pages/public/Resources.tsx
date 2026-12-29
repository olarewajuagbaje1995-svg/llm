import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function ResourcesPage() {
  return (
    <div className="space-y-12">
      <SEO title="Resources" description="IDPPAG Academy resources — guides, references, and further reading." />
      <MockIndicator message="Preview mode — Resources content is static; no backend is connected." />

      <section className="py-12">
        <div className="container px-4">
          <h1 className="text-2xl font-semibold text-slate-900 mb-6">Resources</h1>
          <p className="text-slate-600 leading-relaxed">
            Explore guides, reference summaries, and further reading to support your studies.
          </p>
          <div className="mt-6 border border-slate-200 rounded-lg bg-slate-50 p-6">
            <h3 className="font-semibold text-slate-900 mb-2">Coming soon</h3>
            <p className="text-sm text-slate-600">A curated resource library will be available here.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
