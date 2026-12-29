import * as React from 'react'
import { useParams, Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import {
  Card,
  CardContent,
  CardFooter,
} from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { getProgrammeBySlug } from '@/lib/data'
import { formatCurrency } from '@/lib/utils'

export function ProgrammeDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [programme, setProgramme] = React.useState<{
    title: string
    slug: string
    description: string
    category: string
    level: string
    duration: string
    instructor: string
    price: number
    currency: string
  } | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [source, setSource] = React.useState<'supabase' | 'mock' | null>(null)
  const [notFound, setNotFound] = React.useState(false)

  React.useEffect(() => {
    if (!slug) {
      setNotFound(true)
      setLoading(false)
      return
    }
    getProgrammeBySlug(slug).then(({ programme, source }) => {
      if (!programme) {
        setNotFound(true)
        setLoading(false)
        return
      }
      setProgramme({
        title: programme.title,
        slug: programme.slug,
        description: programme.description || '',
        category: programme.category || '',
        level: programme.level || '',
        duration: programme.duration || '',
        instructor: programme.instructor || '',
        price: programme.price ?? 0,
        currency: programme.currency || 'NGN',
      })
      setSource(source.kind)
      setLoading(false)
    }).catch(() => {
      setNotFound(true)
      setLoading(false)
    })
  }, [slug])

  return (
    <div className="space-y-12">
      <MockIndicator message="Preview mode — programme detail is mock until a Supabase project is linked." />

      <section className="py-12">
        <div className="container px-4">
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-4 w-full" />
            </div>
          ) : notFound ? (
            <EmptyState
              title="Programme not found"
              description="The requested programme is not published or does not exist."
            />
          ) : programme ? (
            <>
              <div className="flex items-center justify-between mb-6">
                <Link to="/programmes" className="text-sm text-warm-600 hover:underline">
                  ← Back to programmes
                </Link>
                {source === 'mock' && <Badge variant="outline">Mock data</Badge>}
              </div>
              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <Card className="mb-6">
                    <CardContent className="pt-0">
                      <span className="inline-block mb-2 text-[10px] font-bold uppercase tracking-tighter text-slate-400">
                        {programme.category}
                      </span>
                      <h1 className="text-2xl font-semibold text-slate-900">{programme.title}</h1>
                      <p className="text-slate-600">{programme.description}</p>
                    </CardContent>
                    <CardFooter className="flex flex-col sm:flex-row sm:items-center gap-3 border-t-0 pt-0">
                      <Badge variant="secondary">{programme.level}</Badge>
                      <Badge variant="secondary">{programme.duration}</Badge>
                      <span className="text-slate-500 text-sm">Instructor: {programme.instructor}</span>
                    </CardFooter>
                  </Card>

                  <Card>
                    <CardContent>
                      <h2 className="text-lg font-semibold text-slate-900 mb-4">Overview</h2>
                      <p className="text-slate-600 leading-relaxed">
                        {programme.description} This programme covers the core concepts, frameworks,
                        and practical skills needed to operate confidently in this domain.
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div className="lg:col-span-1">
                  <Card>
                    <CardContent>
                      <h2 className="text-lg font-semibold text-slate-900 mb-4">Investment</h2>
                      <div className="mb-6">
                        <span className="text-2xl font-bold text-slate-900">
                          {formatCurrency(programme.price, programme.currency)}
                        </span>
                      </div>
                      <Link to="/admissions">
                        <Button size="lg" className="w-full">
                          Apply now
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </>)
          : null}
        </div>
      </section>
    </div>
  )
}
