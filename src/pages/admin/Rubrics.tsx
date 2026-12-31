import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import {
  getAdminRubrics,
  createRubric,
  updateRubric,
  deleteRubric,
} from '@/lib/data'

export function AdminRubricsPage() {
  const [rubrics, setRubrics] = React.useState<{
    id: string
    title: string
    description: string | null
    is_active: boolean
    criteria: { id: string; title: string; max_points: number }[]
  }[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [creating, setCreating] = React.useState(false)

  React.useEffect(() => {
    loadRubrics()
  }, [])

  async function loadRubrics() {
    setLoading(true)
    setError(null)
    try {
      const { rubrics: data, error } = await getAdminRubrics()
      if (error) {
        setError(error)
        return
      }
      setRubrics(
        data.map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description ?? null,
          is_active: Boolean(r.is_active),
          criteria: [],
        })),
      )
    } catch {
      setError('Failed to load rubrics.')
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setCreating(true)
    try {
      const { error } = await createRubric({
        title,
        description: description || null,
        is_active: true,
      })
      if (error) throw new Error(error)
      setTitle('')
      setDescription('')
      await loadRubrics()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create rubric.')
    } finally {
      setCreating(false)
    }
  }

  async function toggleActive(rubric: { id: string; is_active: boolean }) {
    try {
      const { error } = await updateRubric(rubric.id, {
        is_active: !rubric.is_active,
      } as never)
      if (error) throw new Error(error)
      await loadRubrics()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update rubric.')
    }
  }

  async function handleDelete(rubric: { id: string; title: string }) {
    if (!window.confirm(`Delete rubric "${rubric.title}"?`)) return
    try {
      const { error } = await deleteRubric(rubric.id)
      if (error) throw new Error(error)
      await loadRubrics()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete rubric.')
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Rubrics" title="Loading rubrics…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading rubrics…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Rubrics"
        title="Rubrics"
        description="Manage assessment rubrics and marking criteria."
      />

      {error && <Badge variant="error">{error}</Badge>}

      <Card className="p-4 space-y-3">
        <form onSubmit={handleCreate}>
          <h3 className="text-sm font-semibold text-navy-900 mb-2">Create rubric</h3>
          <div className="grid gap-3 sm:grid-cols-4 items-end">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Rubric title"
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent sm:col-span-2"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              rows={2}
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent sm:col-span-4"
            />
            <Button type="submit" disabled={creating || !title}>
              {creating ? 'Creating…' : 'Create'}
            </Button>
          </div>
        </form>
      </Card>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="pb-2 text-sm font-semibold text-slate-500">Rubric</th>
              <th className="pb-2 text-sm font-semibold text-slate-500">Description</th>
              <th className="pb-2 text-sm font-semibold text-slate-500">Status</th>
              <th className="pb-2 text-sm font-semibold text-slate-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rubrics.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-8 text-center text-slate-500 text-sm">
                  No rubrics yet.
                </td>
              </tr>
            ) : (
              rubrics.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="py-4 text-sm font-medium text-navy-900">{r.title}</td>
                  <td className="py-4 text-sm text-slate-500">
                    {r.description || '—'}
                  </td>
                  <td className="py-4 text-sm">
                    <Badge variant={r.is_active ? 'default' : 'secondary'}>
                      {r.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="py-4 text-right flex gap-2 justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleActive(r)}
                    >
                      {r.is_active ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(r)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-400">
        Rubric criteria are managed per rubric.
      </p>
    </PageLayout>
  )
}
