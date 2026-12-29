import * as React from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/components/auth/AuthProvider'
import { getGrades, requestReassessment, isReassessmentAllowed } from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'

export function StudentGradesPage() {
  const { user } = useAuth()
  const profileId = (user?.id ?? 'profile-1') as string
  const [grades, setGrades] = React.useState<{
    id: string
    attempt_id: string
    score: number | null
    status: string
    created_at: string
  }[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [requesting, setRequesting] = React.useState<Set<string>>(new Set())

  React.useEffect(() => {
    loadGrades()
  }, [profileId])

  async function loadGrades() {
    setLoading(true)
    setError(null)
    try {
      const { grades: data } = await getGrades()
      setGrades(
        data.map((g) => ({
          id: g.id,
          attempt_id: g.attempt_id,
          score: g.score ?? null,
          status: g.status ?? 'graded',
          created_at: g.created_at,
        })),
      )
    } catch {
      setError('Failed to load grades.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRequestReassessment(attemptId: string) {
    if (requesting.has(attemptId)) return
    const { allowed } = await isReassessmentAllowed(profileId, attemptId)
    if (!allowed) {
      setError('Reassessment is not allowed for this attempt.')
      return
    }
    setRequesting((prev) => new Set([...prev, attemptId]))
    try {
      const reason = window.prompt('Why are you requesting a reassessment?')
      if (!reason) return
      const { error } = await requestReassessment(attemptId, reason)
      if (error) {
        setError(error)
        return
      }
      setError(null)
      await loadGrades()
    } finally {
      setRequesting((prev) => {
        const next = new Set(prev)
        next.delete(attemptId)
        return next
      })
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500">
        Loading grades…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">My grades</h1>
          <p className="text-sm text-slate-500">
            Your published assessment grades and reassessment requests.
          </p>
        </div>
      </div>

      {error && <Badge variant="error">{error}</Badge>}

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="pb-2 text-sm font-semibold text-slate-500">Assessment attempt</th>
              <th className="pb-2 text-sm font-semibold text-slate-500">Score</th>
              <th className="pb-2 text-sm font-semibold text-slate-500">Status</th>
              <th className="pb-2 text-sm font-semibold text-slate-500">Published</th>
              <th className="pb-2 text-sm font-semibold text-slate-500 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {grades.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500 text-sm">
                  No published grades yet.
                </td>
              </tr>
            ) : (
              grades.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50">
                  <td className="py-4 text-sm text-slate-900">Attempt {g.attempt_id.slice(-6)}</td>
                  <td className="py-4 text-sm text-slate-900">
                    {g.score === null ? '—' : `${g.score}%`}
                  </td>
                  <td className="py-4 text-sm">
                    <Badge variant={g.status === 'published' ? 'default' : 'secondary'}>
                      {g.status}
                    </Badge>
                  </td>
                  <td className="py-4 text-sm text-slate-500">{g.created_at.slice(0, 10)}</td>
                  <td className="py-4 text-right">
                    <Button
                      size="sm"
                      onClick={() => handleRequestReassessment(g.attempt_id)}
                      disabled={requesting.has(g.attempt_id)}
                    >
                      {requesting.has(g.attempt_id) ? 'Requesting…' : 'Request reassessment'}
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-400">
        Reassessment requests are reviewed by an assessor and are only allowed
        for attempts that were not passed.
      </p>

      <MockIndicator message="Preview mode — grades data is mock." />
    </div>
  )
}
