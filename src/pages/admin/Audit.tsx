import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { FileText, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { getAuditLogs, type AuditLog } from '@/lib/data'

export function AdminAuditPage() {
  const [query, setQuery] = React.useState('')
  const [logs, setLogs] = React.useState<AuditLog[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    loadLogs()
  }, [])

  async function loadLogs() {
    setLoading(true)
    setError(null)
    try {
      const { logs: data } = await getAuditLogs()
      setLogs(data)
    } catch {
      setError('Failed to load audit logs.')
    } finally {
      setLoading(false)
    }
  }

  const filtered = logs.filter(
    (log) =>
      !query ||
      log.action.toLowerCase().includes(query.toLowerCase()) ||
      log.target_table?.toLowerCase().includes(query.toLowerCase()) ||
      log.target_id?.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Audit logs"
        title="Audit logs"
        description="Review platform activity and administrative actions."
        actions={
          <Button variant="outline" size="sm" onClick={loadLogs} disabled={loading}>
            <FileText className="h-4 w-4 mr-2" /> Refresh
          </Button>
        }
      />

      {loading && (
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading audit logs…
        </div>
      )}

      {!loading && (
        <Card>
          <div className="p-6">
            {error && (
              <div className="mb-4 rounded-lg border border-error/20 bg-errorLight p-4 text-error-dark text-sm">
                {error}
              </div>
            )}
            <div className="flex gap-3 mb-6">
              <div className="relative flex-1 w-full sm:w-[300px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="audit-search"
                  label="Search audit logs"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="overflow-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="h-11 px-4 text-left font-medium text-slate-600">
                      Time
                    </th>
                    <th className="h-11 px-4 text-left font-medium text-slate-600">Actor</th>
                    <th className="h-11 px-4 text-left font-medium text-slate-600">Action</th>
                    <th className="h-11 px-4 text-left font-medium text-slate-600">
                      Target table
                    </th>
                    <th className="h-11 px-4 text-left font-medium text-slate-600">Target id</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500 text-sm">
                        No audit entries found.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50">
                        <td className="p-4 text-sm text-slate-500">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="p-4 text-sm text-navy-900 truncate">
                          {log.actor_id ?? '—'}
                        </td>
                        <td className="p-4 text-sm text-slate-600">{log.action}</td>
                        <td className="p-4 text-sm text-slate-600 truncate max-w-[200px]">
                          {log.target_table ?? '—'}
                        </td>
                        <td className="p-4 text-sm text-slate-600 truncate">
                          {log.target_id ?? '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      )}
    </PageLayout>
  )
}
