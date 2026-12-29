import * as React from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useAuth } from '@/components/auth/AuthProvider'
import { getPortfolioItems, addPortfolioItem } from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'

function isHttpUrl(url: string): boolean {
  try {
    const u = new URL(url)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export function StudentPortfolioPage() {
  const { user } = useAuth()
  const profileId = (user?.id ?? 'profile-1') as string
  const [items, setItems] = React.useState<{
    id: string
    title: string
    description: string | null
    artifact_url: string | null
    created_at: string
  }[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [artifactUrl, setArtifactUrl] = React.useState('')
  const [creating, setCreating] = React.useState(false)

  React.useEffect(() => {
    loadItems()
  }, [profileId])

  async function loadItems() {
    setLoading(true)
    setError(null)
    try {
      const { items: data } = await getPortfolioItems(profileId)
      setItems(
        data.map((i) => ({
          id: i.id,
          title: i.title,
          description: i.description,
          artifact_url: i.artifact_url,
          created_at: i.created_at,
        })),
      )
    } catch {
      setError('Failed to load portfolio items.')
    } finally {
      setLoading(false)
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setCreating(true)
    try {
      const { item, error } = await addPortfolioItem(profileId, {
        title,
        description: description || null,
        artifact_url: artifactUrl || null,
        assessment_id: null,
      })
      if (error) {
        setError(error)
        return
      }
      if (item) {
        setItems((prev) => [
          { id: item.id, title: item.title, description: item.description, artifact_url: item.artifact_url, created_at: item.created_at },
          ...prev,
        ])
        setTitle('')
        setDescription('')
        setArtifactUrl('')
      }
    } catch {
      setError('Failed to add portfolio item.')
    } finally {
      setCreating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500">
        Loading portfolio…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">My portfolio</h1>
          <p className="text-sm text-slate-500">
            Your passed assessment work and portfolio items.
          </p>
        </div>
      </div>

      {error && <Badge variant="error">{error}</Badge>}

      <Card>
        <form onSubmit={handleAdd} className="p-4 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">Add portfolio item</h3>
          <div className="grid gap-3 sm:grid-cols-4 items-end">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent sm:col-span-2"
            />
            <input
              value={artifactUrl}
              onChange={(e) => setArtifactUrl(e.target.value)}
              placeholder="Artifact URL (optional)"
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent sm:col-span-2"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              rows={2}
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-warm-500 focus:border-transparent sm:col-span-4"
            />
            <Button type="submit" disabled={creating || !title}>
              {creating ? 'Adding…' : 'Add'}
            </Button>
          </div>
        </form>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {items.length === 0 ? (
          <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
            <p className="text-slate-500 text-sm">No portfolio items yet.</p>
          </div>
        ) : (
          items.map((i) => (
            <Card key={i.id}>
              <div className="p-4">
                <h4 className="font-semibold text-slate-900">{i.title}</h4>
                {i.description && <p className="text-sm text-slate-500">{i.description}</p>}
                {i.artifact_url && isHttpUrl(i.artifact_url) && (
                  <a
                    href={i.artifact_url}
                    className="text-sm text-warm-600 underline hover:text-warm-700"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open artifact
                  </a>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      <MockIndicator message="Preview mode — portfolio data is mock." />
    </div>
  )
}
