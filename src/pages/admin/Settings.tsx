import { PageLayout, PageHeader } from '@/components/layouts'
import { AlertTriangle } from 'lucide-react'
import { Card } from '@/components/ui/Card'

export function AdminSettingsPage() {
  return (
    <PageLayout>
      <PageHeader
        eyebrow="Settings"
        title="Settings"
        description="Institution-wide settings are not yet persisted."
      />

      <Card className="p-8 border border-amber/20 bg-amber/5 rounded-lg">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-navy-900">Settings not yet connected</h3>
            <p className="mt-1 text-sm text-slate-600">
              There is no <code className="font-mono text-slate-800">settings</code> table in the
              database schema, so institution-wide settings cannot be persisted yet.
            </p>
            <ul className="mt-3 text-sm text-slate-600 list-disc list-inside space-y-1">
              <li>
                Add a <code className="font-mono text-slate-800">settings</code> table (key/value
                store) to the schema before this page can save settings.
              </li>
              <li>
                Until then, changes made here are not persisted and will be lost on refresh.
              </li>
            </ul>
          </div>
        </div>
      </Card>
    </PageLayout>
  )
}
