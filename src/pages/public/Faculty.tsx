import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function FacultyPage() {
  return (
    <div className="space-y-12">
      <SEO title="Faculty" description="IDPPAG Academy faculty — instructors and academic team." />
      <MockIndicator message="Preview mode — Faculty content is static; no backend is connected." />

      <section className="py-12">
        <div className="container px-4">
          <h1 className="text-2xl font-semibold text-slate-900 mb-6">Faculty</h1>
          <p className="text-slate-600 leading-relaxed">
            IDPPAG Academy programmes are taught by practitioners and subject-matter experts in
            data protection, AI governance, and cybersecurity. Faculty details are shown on each
            programme page.
          </p>
        </div>
      </section>
    </div>
  )
}
