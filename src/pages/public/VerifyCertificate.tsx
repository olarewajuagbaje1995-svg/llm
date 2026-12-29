import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function VerifyCertificatePage() {
  return (
    <div className="space-y-12">
      <SEO title="Verify Certificate" description="Verify an IDPPAG Academy certificate using its unique serial." />
      <MockIndicator message="Preview mode — Certificate verification is not connected to a backend." />

      <section className="py-12">
        <div className="container px-4">
          <h1 className="text-2xl font-semibold text-slate-900 mb-6">Verify Certificate</h1>
          <p className="text-slate-600 mb-6">
            Enter a certificate serial to verify its status. Certificate verification is backed by
            the IDPPAG Academy public verification register (coming soon).
          </p>
          <div className="border border-slate-200 rounded-lg bg-slate-50 p-6 max-w-md">
            <p className="text-sm text-slate-600">
              Public verification will be available once the certificate engine and backend are connected.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
