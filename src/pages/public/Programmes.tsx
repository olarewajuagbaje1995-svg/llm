import * as React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import {
  Card,
  CardDescription,
  CardFooter,
  CardTitle,
} from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { getProgrammes } from '@/lib/data'

export function ProgrammesPage() {
  const [programmes, setProgrammes] = React.useState<ProgrammePreview[]>([])
  const [loading, setLoading] = React.useState(true)
  const [source, setSource] = React.useState<'supabase' | 'mock' | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  type ProgrammePreview = { title: string; slug: string; description: string; category: string }

  React.useEffect(() => {
    getProgrammes().then(({ programmes, source }) => {
      setProgrammes(
        programmes.map((p) => ({
          title: p.title,
          slug: p.slug,
          description: p.description || '',
          category: p.category || '',
        }))
      )
      setSource(source.kind)
      setLoading(false)
    }).catch((err) => {
      setError(err instanceof Error ? err.message : 'Failed to load programmes.')
      setLoading(false)
    })
  }, [])

  return (
    <div className="space-y-12">
      <MockIndicator message="Preview mode — programme catalogue is mock until a Supabase project is linked." />

      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <section className="py-12">
        <div className="container px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">Programmes</h1>
              <p className="text-slate-600">Professional education in data protection, AI governance, and cybersecurity.</p>
            </div>
            {source === 'mock' && <Badge variant="outline">Mock data</Badge>}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-64" />
              ))}
            </div>
          ) : programmes.length === 0 ? (
            <EmptyState title="No programmes available" description="No published programmes found." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {programmes.map((p) => (
                <Card key={p.slug} className="h-full flex flex-col border-slate-200">
                  <div className="flex-grow">
                    <span className="inline-block mb-2 text-[10px] font-bold uppercase tracking-tighter text-slate-400">
                      {p.category}
                    </span>
                    <CardTitle>{p.title}</CardTitle>
                    <CardDescription>{p.description}</CardDescription>
                  </div>
                  <CardFooter>
                    <Link to={`/programmes/${p.slug}`}>
                      <Button variant="ghost" size="sm" className="w-full">
                        View programme
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
