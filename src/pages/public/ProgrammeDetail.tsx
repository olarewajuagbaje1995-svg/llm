import * as React from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FolderKanban,
  GraduationCap,
  ShieldCheck,
  UserCheck,
} from 'lucide-react'
import { SEO } from '@/components/ui/SEO'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardFooter } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { getProgrammeBySlug } from '@/lib/data'
import { formatCurrency } from '@/lib/utils'
import { PageHeader, PageLayout } from '@/components/layouts'

interface ProgrammeDetailState {
  title: string
  slug: string
  description: string
  category: string
  level: string
  duration: string
  instructor: string
  price: number
  currency: string
}

const ASSESSMENT_MILESTONES = [
  {
    icon: BookOpenCheck,
    title: 'Structured Module Lessons',
    copy: 'Work through core frameworks, case briefings, and practical checklists.',
  },
  {
    icon: ClipboardCheck,
    title: '1-of-3 Scenario Exams',
    copy: 'Choose one scenario per module and meet the 70% rubric pass standard.',
  },
  {
    icon: FolderKanban,
    title: 'Assessed Portfolio',
    copy: 'Passed submissions build evidence of applied governance and compliance work.',
  },
  {
    icon: FileCheck2,
    title: 'Human Final Sign-Off',
    copy: 'Certificates issue only after final project approval by a qualified assessor.',
  },
]

export function ProgrammeDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [programme, setProgramme] = React.useState<ProgrammeDetailState | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [source, setSource] = React.useState<'supabase' | 'mock' | null>(null)
  const [notFound, setNotFound] = React.useState(false)

  React.useEffect(() => {
    let active = true

    if (!slug) {
      setNotFound(true)
      setLoading(false)
      return
    }

    setLoading(true)
    setNotFound(false)

    getProgrammeBySlug(slug)
      .then(({ programme: data, source: src }) => {
        if (!active) return
        if (!data) {
          setNotFound(true)
          setLoading(false)
          return
        }
        setProgramme({
          title: data.title,
          slug: data.slug,
          description: data.description || '',
          category: data.category || '',
          level: data.level || '',
          duration: data.duration || '',
          instructor: data.instructor || '',
          price: data.price ?? 0,
          currency: data.currency || 'NGN',
        })
        setSource(src.kind)
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setNotFound(true)
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [slug])

  return (
    <div className="bg-background text-slate-900 pb-20">
      <SEO
        title={programme ? `${programme.title} | IDPPAG Academy` : 'Programme Detail | IDPPAG Academy'}
        description={
          programme?.description ||
          'Programme syllabus, cohort structure, assessment standards, and admissions details.'
        }
      />

      <PageLayout>
        <PageHeader
          eyebrow={programme?.category || 'Programme Specification'}
          title={loading ? 'Loading programme…' : programme ? programme.title : 'Programme not found'}
          description={programme?.description}
          actions={
            <Link
              to="/programmes"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-warm-700 hover:text-navy-900 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to programmes
            </Link>
          }
        />

        {/* Main Content */}
        <section className="container mx-auto px-5 sm:px-8 lg:px-10 pt-10 space-y-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 animate-slide-up">
            <MockIndicator message="Preview mode — programme detail uses mock data until a live Supabase project is linked." />
            {source === 'mock' && (
              <Badge variant="outline" className="border-warm-300 bg-warm-50 text-warm-700">
                Mock data
              </Badge>
            )}
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4 shadow-xs animate-slide-up">
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          ) : notFound ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs animate-slide-up">
              <EmptyState
                title="Programme not found"
                description="The requested programme is not published or does not exist."
              />
              <div className="mt-6 text-center">
                <Link to="/programmes">
                  <Button className="bg-navy-900 text-white">
                    View all programmes
                  </Button>
                </Link>
              </div>
            </div>
          ) : programme ? (
            <div className="grid gap-8 lg:grid-cols-12 items-start animate-slide-up">
              {/* Left Syllabus & Assessment Column */}
              <div className="lg:col-span-8 space-y-6">
                <Card className="overflow-hidden rounded-2xl border border-slate-200 border-t-4 border-t-navy-900 bg-white shadow-xs">
                  <CardContent className="p-6 sm:p-8 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-warm-700">
                        {programme.category || 'Core Track'}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-600">
                        /{programme.slug}
                      </span>
                    </div>

                    <h2 className="text-2xl font-bold text-navy-900">{programme.title}</h2>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {programme.description ||
                        'Structured professional training focused on compliance, risk control, and verifiable execution.'}
                    </p>
                  </CardContent>
                  <CardFooter className="flex flex-wrap items-center gap-3 border-t border-slate-100 bg-gold-50/40 px-6 py-4">
                    {programme.level && <Badge variant="secondary">{programme.level}</Badge>}
                    {programme.duration && <Badge variant="secondary">{programme.duration}</Badge>}
                    {programme.instructor && (
                      <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                        <UserCheck className="h-4 w-4 text-warm-700" />
                        Faculty: <strong className="text-navy-900">{programme.instructor}</strong>
                      </span>
                    )}
                  </CardFooter>
                </Card>

                <Card className="rounded-2xl border border-slate-200 bg-white shadow-xs">
                  <CardContent className="p-6 sm:p-8 space-y-4">
                    <h2 className="text-lg font-bold text-navy-900">Programme Overview</h2>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {programme.description} This programme covers core regulatory and governance
                      concepts, practical frameworks, and defensible decision-making within a
                      fixed 30-day cohort cadence.
                    </p>

                    <div className="grid gap-4 pt-2 sm:grid-cols-2">
                      {ASSESSMENT_MILESTONES.map(({ icon: Icon, title, copy }) => (
                        <div
                          key={title}
                          className="rounded-xl border border-slate-200/90 bg-gold-50 p-4 space-y-1.5"
                        >
                          <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                            <Icon className="h-4 w-4 text-warm-700" />
                            <span>{title}</span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{copy}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Admissions & Investment Rail */}
              <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
                <Card className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                  <div className="bg-navy-900 px-6 py-4 text-white flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-300">
                        Cohort Tuition
                      </div>
                      <h2 className="text-base font-bold mt-0.5">Investment &amp; Entry</h2>
                    </div>
                    <GraduationCap className="h-5 w-5 text-gold-300" />
                  </div>
                  <CardContent className="p-6 space-y-5">
                    <div>
                      <span className="text-3xl font-bold text-navy-900">
                        {formatCurrency(programme.price, programme.currency)}
                      </span>
                      <p className="text-xs text-slate-500 mt-1">
                        Server-verified payment activates cohort classroom access.
                      </p>
                    </div>

                    <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 border-t border-slate-100 pt-4">
                      <li className="flex items-start gap-2">
                        <CalendarClock className="h-4 w-4 text-gold-500 shrink-0 mt-0.5" />
                        <span>30-day fixed cohort schedule &amp; deadlines</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-gold-500 shrink-0 mt-0.5" />
                        <span>1-of-3 scenario exams (70% rubric threshold)</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <BadgeCheck className="h-4 w-4 text-gold-500 shrink-0 mt-0.5" />
                        <span>Human assessor approval required for certificate</span>
                      </li>
                    </ul>

                    <div className="space-y-2.5 pt-1">
                      <Link to={`/apply/${programme.slug}`}>
                        <Button
                          size="lg"
                          className="w-full bg-gold-500 text-[#101D35] font-bold gap-2"
                        >
                          Apply for cohort <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link to="/admissions">
                        <Button variant="outline" size="md" className="w-full text-navy-900 border-navy-900 hover:bg-navy-50">
                          Admissions &amp; payment rules
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>

                <div className="rounded-2xl border border-warm-200/80 bg-warm-50 p-4 text-xs text-[#101D35] space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-warm-700">
                    <ShieldCheck className="h-4 w-4" />
                    Verification &amp; Support
                  </div>
                  <p className="leading-relaxed text-slate-700">
                    Questions about prerequisites or institutional invoicing?{' '}
                    <Link to="/contact" className="font-semibold text-navy-900 underline">
                      Contact admissions
                    </Link>
                    .
                  </p>
                </div>
              </aside>
            </div>
          ) : null}
        </section>
      </PageLayout>
    </div>
  )
}
