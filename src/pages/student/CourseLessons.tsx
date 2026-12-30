import * as React from 'react'
import { useParams } from 'react-router-dom'
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  PlayCircle,
  RotateCcw,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/components/auth/AuthProvider'
import {
  getCourseLessons,
  getVideoPlaybackProgress,
  recordVideoPlayback,
} from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { PageHeader, PageLayout } from '@/components/layouts'
import { Card } from '@/components/ui/Card'

type LessonLike = {
  id: string
  title: string
  lesson_type: string
  duration_minutes: number | null
  duration_seconds: number | null
  position: number
  content: unknown
}

type ModuleWithLessons = {
  id: string
  title: string
  lessons: LessonLike[]
}

type LessonFilter = 'all' | 'pending' | 'completed'

const COMPLETION_THRESHOLD = 0.9

const FILTER_LABELS: Record<LessonFilter, string> = {
  all: 'All lessons',
  pending: 'In progress',
  completed: 'Completed',
}

function useVideoPlayback(profileId: string, lessonId: string) {
  const [progress, setProgress] = React.useState<{
    watch_seconds: number
    duration_seconds: number
    completed: boolean
  } | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [localSeconds, setLocalSeconds] = React.useState(0)

  const dirtyRef = React.useRef(false)
  const localSecondsRef = React.useRef(0)

  const flush = React.useCallback(async () => {
    if (!dirtyRef.current) return
    dirtyRef.current = false
    const seconds = localSecondsRef.current
    localSecondsRef.current = 0
    setLocalSeconds(0)
    const { error } = await recordVideoPlayback(profileId, lessonId, seconds)
    if (error) {
      localSecondsRef.current += seconds
      setLocalSeconds(localSecondsRef.current)
      dirtyRef.current = true
    }
  }, [profileId, lessonId])

  React.useEffect(() => {
    let active = true
    setLoading(true)
    ;(async () => {
      const { progress: data } = await getVideoPlaybackProgress(profileId, lessonId)
      if (!active) return
      setProgress(data ?? null)
      const initial = data?.watch_seconds ?? 0
      localSecondsRef.current = initial
      setLocalSeconds(initial)
      dirtyRef.current = false
      setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [profileId, lessonId])

  React.useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (dirtyRef.current) {
        void flush()
      }
    }, 5000)
    return () => window.clearInterval(intervalId)
  }, [flush])

  React.useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') void flush()
    }
    const handleUnload = () => void flush()
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('beforeunload', handleUnload)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('beforeunload', handleUnload)
    }
  }, [flush])

  const tick = React.useCallback(() => {
    localSecondsRef.current += 1
    setLocalSeconds(localSecondsRef.current)
    dirtyRef.current = true
  }, [])

  const markComplete = React.useCallback(async () => {
    await flush()
    localSecondsRef.current = 0
    setLocalSeconds(0)
    dirtyRef.current = false
  }, [flush])

  return {
    progress,
    loading,
    tick,
    markComplete,
    localSeconds,
  }
}

function LessonRow({
  lesson,
  profileId,
  isActive,
  onSelect,
  onComplete,
}: {
  lesson: LessonLike
  profileId: string
  isActive: boolean
  onSelect: () => void
  onComplete: () => void
}) {
  const tracker = useVideoPlayback(profileId, lesson.id)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!isActive) return
    const id = window.setInterval(tracker.tick, 1000)
    return () => window.clearInterval(id)
  }, [isActive, tracker.tick])

  const duration = lesson.duration_seconds ?? (lesson.duration_minutes ?? 0) * 60
  const watched = tracker.localSeconds
  const isCompleted = lesson.lesson_type === 'completed' || Boolean(tracker.progress?.completed)
  const threshold = Math.max(1, Math.round(duration * COMPLETION_THRESHOLD))
  const nearlyComplete = !isCompleted && duration > 0 && watched >= threshold

  async function handleComplete() {
    setSaving(true)
    setError(null)
    try {
      await tracker.markComplete()
      onComplete()
    } catch {
      setError('Could not mark lesson complete.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className={`rounded-lg border px-5 py-4 transition-colors ${
        isActive
          ? 'border-gold-500 bg-gold-50'
          : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {isCompleted ? (
              <span className="inline-flex items-center gap-1 rounded-sm bg-navy-900 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
                <CheckCircle2 className="h-3 w-3 text-gold-500" />
                Complete
              </span>
            ) : isActive ? (
              <span className="inline-flex items-center gap-1 rounded-sm border border-gold-500/60 bg-gold-50/30 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-navy-900">
                <PlayCircle className="h-3 w-3 text-warm-600" />
                Active
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-sm border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-600">
                <Clock className="h-3 w-3 text-warm-600" />
                {lesson.lesson_type || 'Lesson'}
              </span>
            )}
            {duration > 0 && (
              <span className="text-slate-500 tabular-nums">
                {Math.floor(duration / 60)}m {duration % 60}s
              </span>
            )}
          </div>

          <h4 className="text-sm font-semibold text-navy-900 sm:text-base">{lesson.title}</h4>

          {watched > 0 && !isCompleted && (
            <p className="text-xs text-slate-500 tabular-nums">
              Watched {watched}s{duration > 0 ? ` / ${duration}s` : ''}
            </p>
          )}
          {nearlyComplete && (
            <p className="text-xs font-medium text-warm-600">
              90% threshold reached — mark complete to record this lesson.
            </p>
          )}
          {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!isCompleted && !isActive && (
            <Button type="button" onClick={onSelect} variant="outline">
              Resume
            </Button>
          )}
          <Button
            type="button"
            disabled={saving || isCompleted || tracker.loading}
            onClick={() => void handleComplete()}
            className={isCompleted ? '' : 'bg-navy-900 text-white hover:bg-navy-800'}
          >
            {saving ? 'Saving…' : isCompleted ? 'Completed' : 'Mark complete'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function StudentCourseLessonsPage() {
  const { user } = useAuth()
  const { courseId } = useParams<{ courseId?: string }>()
  const profileId = (user?.id ?? 'profile-1') as string

  const [modules, setModules] = React.useState<ModuleWithLessons[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [activeLessonId, setActiveLessonId] = React.useState<string | null>(null)
  const [filter, setFilter] = React.useState<LessonFilter>('all')
  const [searchQuery, setSearchQuery] = React.useState('')

  const loadModules = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { modules: data } = await getCourseLessons(courseId ?? '')
      const loaded = data.map((m) => ({
        id: m.id,
        title: m.title,
        lessons: (((m as unknown as { lessons: unknown[] }).lessons ?? []) as unknown[]).map((l) => {
          const lesson = l as Record<string, unknown>
          return {
            id: String(lesson.id ?? ''),
            title: String(lesson.title ?? ''),
            lesson_type: String(lesson.lesson_type ?? ''),
            duration_minutes:
              lesson.duration_minutes == null ? null : Number(lesson.duration_minutes),
            duration_seconds:
              lesson.duration_seconds == null ? null : Number(lesson.duration_seconds),
            position: Number(lesson.position ?? 0),
            content: lesson.content,
          } as LessonLike
        }),
      }))
      setModules(loaded.sort((a, b) => a.title.localeCompare(b.title)))
    } catch {
      setError('Unable to load course lessons right now.')
    } finally {
      setLoading(false)
    }
  }, [courseId])

  React.useEffect(() => {
    void loadModules()
  }, [loadModules])

  const findNextUncompleted = React.useCallback(
    (skipId: string): string | null => {
      for (const m of modules) {
        for (const l of m.lessons) {
          if (l.id !== skipId && l.lesson_type !== 'completed') return l.id
        }
      }
      return null
    },
    [modules],
  )

  function markComplete(lessonId: string) {
    setModules((prev) =>
      prev.map((m) => ({
        ...m,
        lessons: m.lessons.map((l) =>
          l.id === lessonId ? { ...l, lesson_type: 'completed' } : l,
        ),
      })),
    )
    const next = findNextUncompleted(lessonId)
    setActiveLessonId(next ?? null)
  }

  React.useEffect(() => {
    if (activeLessonId === null && modules.length > 0) {
      setActiveLessonId(findNextUncompleted('__none__'))
    }
  }, [modules, activeLessonId, findNextUncompleted])

  const completedCount = modules.reduce(
    (sum, m) => sum + m.lessons.filter((l) => l.lesson_type === 'completed').length,
    0,
  )
  const totalCount = modules.reduce((sum, m) => sum + m.lessons.length, 0)
  const pct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100)

  const filteredModules = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return modules
      .map((m) => ({
        ...m,
        lessons: m.lessons.filter((l) => {
          const isDone = l.lesson_type === 'completed'
          if (filter === 'completed' && !isDone) return false
          if (filter === 'pending' && isDone) return false
          if (!q) return true
          return (
            l.title.toLowerCase().includes(q) ||
            m.title.toLowerCase().includes(q) ||
            l.lesson_type.toLowerCase().includes(q)
          )
        }),
      }))
      .filter((m) => m.lessons.length > 0 || (!q && filter === 'all'))
  }, [modules, filter, searchQuery])

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Curriculum &amp; Playback"
        title="Course Lessons"
        description="Work through each module lesson and mark it complete once finished."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <span className="h-2 w-2 rounded-full bg-gold-500" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{pct}%</span>
              <span className="text-slate-600">complete</span>
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <BookOpen className="h-3.5 w-3.5 text-navy-900" aria-hidden="true" />
              <span className="font-semibold tabular-nums">
                {completedCount} / {totalCount}
              </span>
              <span className="text-slate-600">lessons</span>
            </span>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Header progress bar */}
        {totalCount > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-gold-500 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
              />
            </div>
          </div>
        )}

        {/* Toolbar */}
        <section
          aria-label="Filter lessons"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2 lg:border-b-0 lg:pb-0"
              role="tablist"
              aria-label="Lesson completion status"
            >
              {(Object.keys(FILTER_LABELS) as LessonFilter[]).map((key) => {
                const activeTab = filter === key
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab}
                    onClick={() => setFilter(key)}
                    className={`
                      inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2
                      ${activeTab
                        ? 'border-navy-900 bg-navy-900 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-navy-900'
                      }
                    `}
                  >
                    {FILTER_LABELS[key]}
                  </button>
                )
              })}
            </div>

            <label className="relative block w-full min-w-0 sm:w-64">
              <span className="sr-only">Search</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lessons..."
                aria-label="Search lessons"
                className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-warm-500 focus:bg-white focus:ring-2 focus:ring-warm-500/15"
              />
            </label>
          </div>
        </section>

        {/* Error */}
        {error && (
          <section className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">Lessons unavailable</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button type="button" onClick={() => void loadModules()} variant="outline">
                <RotateCcw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          </section>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {[0, 1].map((idx) => (
              <div key={idx} className="h-44 animate-pulse rounded-lg border border-slate-200 bg-white p-6" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredModules.length === 0 && (
          <Card className="p-12 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              {modules.length === 0 ? 'No lessons found in this course' : 'No matching lessons'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              {modules.length === 0
                ? 'Module lessons for this course have not been published yet.'
                : 'Clear your search query or switch back to All lessons.'}
            </p>
            {modules.length > 0 && (
              <div className="mt-5">
                <Button
                  type="button"
                  onClick={() => {
                    setFilter('all')
                    setSearchQuery('')
                  }}
                  variant="outline"
                >
                  Reset filters
                </Button>
              </div>
            )}
          </Card>
        )}

        {/* Modules */}
        {!loading && !error && filteredModules.length > 0 && (
          <div className="space-y-5">
            {filteredModules.map((module) => (
              <section key={module.id} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                  <h2 className="text-base font-semibold text-navy-900">{module.title}</h2>
                  <span className="rounded-sm border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {module.lessons.length} lesson{module.lessons.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {module.lessons.map((lesson) => (
                    <LessonRow
                      key={lesson.id}
                      lesson={lesson}
                      profileId={profileId}
                      isActive={activeLessonId === lesson.id}
                      onSelect={() => setActiveLessonId(lesson.id)}
                      onComplete={() => markComplete(lesson.id)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <MockIndicator message="Preview mode — playback data is mock." />
      </section>
    </PageLayout>
  )
}
