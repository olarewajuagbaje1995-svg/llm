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

export function HomePage() {
  const [programmes, setProgrammes] = React.useState<{ title: string; slug: string; description: string }[]>([])
  const [loading, setLoading] = React.useState(true)
  const [source, setSource] = React.useState<'supabase' | 'mock' | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    getProgrammes().then(({ programmes, source }) => {
      setProgrammes(
        programmes.map((p) => ({
          title: p.title,
          slug: p.slug,
          description: p.description || '',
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
      <MockIndicator message="Preview mode — public site content is mock until a Supabase project is linked." />

      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Hero */}
      <section className="border-b border-slate-200 bg-slate-50 py-16 lg:py-24">
        <div className="container px-4 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 lg:text-4xl">
            IDPPAG Academy
          </h1>
          <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
            Developing Professionals. Building Digital Trust. Shaping the Future.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/programmes">
              <Button size="lg">Explore Programmes</Button>
            </Link>
            <Link to="/admissions">
              <Button variant="ghost" size="lg">Admissions</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured programmes */}
      <section className="py-16">
        <div className="container px-4">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-2xl font-semibold text-slate-900">Featured programmes</h2>
            {source === 'mock' && <Badge variant="outline">Mock data</Badge>}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-56" />
              ))}
            </div>
          ) : programmes.length === 0 ? (
            <EmptyState title="No programmes available" description="No published programmes found." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {programmes.map((p) => (
                <Card key={p.slug} className="h-full flex flex-col">
                  <div className="flex-grow">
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
