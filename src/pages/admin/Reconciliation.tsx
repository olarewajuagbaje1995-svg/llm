import { PageLayout, PageHeader } from '@/components/layouts'
import { AlertTriangle } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'

export function AdminReconciliationPage() {
  return (
    <PageLayout>
      <PageHeader
        eyebrow="Reconciliation"
        title="Reconciliation"
        description="Payment reconciliation is not yet implemented."
      />

      <Card className="p-8 border border-amber/20 bg-amber/5 rounded-lg">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-navy-900">Reconciliation not yet connected</h3>
            <p className="mt-1 text-sm text-slate-600">
              There is no <code className="font-mono text-slate-800">reconciliation</code> table in
              the database schema, so payment reconciliation records cannot be persisted yet.
            </p>
            <ul className="mt-3 text-sm text-slate-600 list-disc list-inside space-y-1">
              <li>
                Add a reconciliation table (or equivalent) to the schema before using this page.
              </li>
              <li>
                Reconciliation depends on payment records existing first — see the Payments page
                limitation notice.
              </li>
            </ul>

            <Badge
              variant="default"
              className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 text-xs font-mono bg-slate-100 text-slate-600 border border-slate-200"
            >
              SQL verification query
            </Badge>
            <pre className="mt-2 overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-300">
              SELECT table_name
              FROM information_schema.tables
              WHERE table_schema = 'public'
                AND table_name IN ('reconciliation', 'payment_reconciliation');
            </pre>
            <p className="mt-2 text-xs text-slate-500">
              Run in the SQL Editor of project <code className="font-mono text-slate-800">fvvwiuxgxrqhcarmymyj</code>.
              If zero rows are returned, the reconciliation table does not exist yet.
            </p>
          </div>
        </div>
      </Card>
    </PageLayout>
  )
}
