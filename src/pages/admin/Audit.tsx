import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { FileText, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'

const AUDIT_LOGS = [
  {
    id: 'log-1',
    actor: 'Admin User',
    action: 'Created programme',
    target: 'Data Protection & Privacy',
    time: '2 hours ago',
    status: 'success',
  },
  {
    id: 'log-2',
    actor: 'Assessor',
    action: 'Graded final project',
    target: 'NDPA compliance programme',
    time: '5 hours ago',
    status: 'success',
  },
  {
    id: 'log-3',
    actor: 'Student',
    action: 'Submitted assessment',
    target: 'NDPA Foundations Assessment',
    time: '1 day ago',
    status: 'success',
  },
  {
    id: 'log-4',
    actor: 'Admin User',
    action: 'Updated cohort',
    target: 'Cohort 4 — January 2025',
    time: '2 days ago',
    status: 'success',
  },
  {
    id: 'log-5',
    actor: 'System',
    action: 'Failed login attempt',
    target: '/admin/login',
    time: '3 days ago',
    status: 'error',
  },
]

export function AdminAuditPage() {
  const [query, setQuery] = React.useState('')

  const filtered = AUDIT_LOGS.filter(
    (log) =>
      !query ||
      log.actor.toLowerCase().includes(query.toLowerCase()) ||
      log.action.toLowerCase().includes(query.toLowerCase()) ||
      log.target.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Audit logs"
        title="Audit logs"
        description="Review platform activity and administrative actions."
        actions={
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" /> Export log
          </Button>
        }
      />

      <Card>
        <div className="p-6">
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
                  <th className="h-11 px-4 text-left font-medium text-slate-600">Time</th>
                  <th className="h-11 px-4 text-left font-medium text-slate-600">Actor</th>
                  <th className="h-11 px-4 text-left font-medium text-slate-600">Action</th>
                  <th className="h-11 px-4 text-left font-medium text-slate-600">Target</th>
                  <th className="h-11 px-4 text-left font-medium text-slate-600">Status</th>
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
                      <td className="p-4 text-sm text-slate-500">{log.time}</td>
                      <td className="p-4 font-medium text-navy-900">{log.actor}</td>
                      <td className="p-4 text-sm text-slate-600">{log.action}</td>
                      <td className="p-4 text-sm text-slate-600 truncate max-w-[200px]">
                        {log.target}
                      </td>
                      <td className="p-4">
                        <Badge
                          variant={log.status === 'success' ? 'success' : 'error'}
                        >
                          {log.status === 'success' ? 'Success' : 'Error'}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Card>
    </PageLayout>
  )
}
