import * as React from 'react'
import { useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { useAuth } from '@/components/auth/AuthProvider'
import { getCourseLessons, getVideoPlaybackProgress, recordVideoPlayback } from '@/lib/data'
import { MockIndicator } from '@/components/ui/MockIndicator'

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

const COMPLETION_THRESHOLD = 0.9

function useVideoPlayback(profileId: string, lessonId: string) {
  const [progress, setProgress] = React.useState<{
    watch_seconds: number
    duration_seconds: number
    completed: boolean
  } | null>(null)
  const [loading, setLoading] = React.useState(true)
  const intervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const dirtyRef = React.useRef(false)
  const localSecondsRef = React.useRef(0)

  const flush = React.useCallback(async () => {
    if (!dirtyRef.current) return
    dirtyRef.current = false
    const seconds = localSecondsRef.current
    localSecondsRef.current = 0
    const { error } = await recordVideoPlayback(profileId, lessonId, seconds)
    if (error) {
      localSecondsRef.current += seconds
      dirtyRef.current = true
    }
  }, [profileId, lessonId])

  React.useEffect(() => {
    setLoading(true)
    ;(async () => {
      const { progress: data } = await getVideoPlaybackProgress(profileId, lessonId)
      setProgress(data ?? null)
      localSecondsRef.current = data?.watch_seconds ?? 0
      setLoading(false)
    })()
  }, [profileId, lessonId])

  React.useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = setInterval(() => {
      dirtyRef.current = true
    }, 5000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  React.useEffect(() => {
    const handle = () => void flush()
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') handle()
    })
    window.addEventListener('beforeunload', handle)
    return () => {
      document.removeEventListener('visibilitychange', handle)
      window.removeEventListener('beforeunload', handle)
    }
  }, [flush])

  const tick = React.useCallback(() => {
    localSecondsRef.current += 1
    dirtyRef.current = true
  }, [])

  const markComplete = React.useCallback(async () => {
    flush()
    localSecondsRef.current = 0
    dirtyRef.current = false
  }, [flush])

  return {
    progress,
    loading,
    tick,
    markComplete,
    localSeconds: localSecondsRef.current,
  }
}

function LessonRow({
  lesson,
  profileId,
  isActive,
  onComplete,
}: {
  lesson: LessonLike
  profileId: string
  isActive: boolean
  onComplete: () => void
}) {
  const tracker = useVideoPlayback(profileId, lesson.id)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  // Tick watch time only while this lesson is the active one being viewed.
  React.useEffect(() => {
    if (!isActive) return
    const id = setInterval(tracker.tick, 1000)
    return () => clearInterval(id)
  }, [isActive, tracker.tick])

  const duration = lesson.duration_seconds ?? (lesson.duration_minutes ?? 0) * 60
  const watched = tracker.localSeconds
  const isCompleted = lesson.lesson_type === 'completed'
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
    <Card className="p-4 border-slate-100 hover:border-blue-200 transition-colors">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <span className="font-medium uppercase">{lesson.lesson_type}</span>
            {duration > 0 && <span>· {duration} s</span>}
          </div>
          <h4 className="font-medium text-slate-900">{lesson.title}</h4>
          {watched > 0 && !isCompleted && (
            <p className="text-xs text-slate-500 mt-1">
              You watched {watched}s / {duration}s
            </p>
          )}
          {nearlyComplete && (
            <p className="text-xs text-amber-700 mt-1">
              90% reached — mark complete to finish this lesson.
            </p>
          )}
          {error && <p className="text-xs text-error mt-1">{error}</p>}
        </div>
        <Button
          size="sm"
          disabled={saving || isCompleted}
          onClick={handleComplete}
        >
          {saving ? 'Saving…' : isCompleted ? 'Complete' : 'Mark complete'}
        </Button>
      </div>
    </Card>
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

  React.useEffect(() => {
    loadModules()
  }, [courseId])

  async function loadModules() {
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
      setError('Failed to load course lessons.')
    } finally {
      setLoading(false)
    }
  }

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

  function findNextUncompleted(skipId: string): string | null {
    for (const m of modules) {
      for (const l of m.lessons) {
        if (l.id !== skipId && l.lesson_type !== 'completed') return l.id
      }
    }
    return null
  }

  React.useEffect(() => {
    if (activeLessonId === null && modules.length > 0) {
      setActiveLessonId(findNextUncompleted('__none__'))
    }
  }, [modules, activeLessonId])

  const completedCount = modules.reduce(
    (sum, m) => sum + m.lessons.filter((l) => l.lesson_type === 'completed').length,
    0,
  )
  const totalCount = modules.reduce((sum, m) => sum + m.lessons.length, 0)
  const pct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100)

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500">
        Loading course…
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Course lessons</h1>
          <p className="text-sm text-slate-500">
            Work through each lesson and mark it complete when you are done.
          </p>
        </div>
      </div>

      {error && <Badge variant="error">{error}</Badge>}

      <div className="flex items-baseline gap-1">
        <span className="text-sm font-semibold text-slate-900">{pct}%</span>
        <span className="text-xs text-slate-500 ml-1">({completedCount} of {totalCount} complete)</span>
      </div>
      <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600"
          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
        />
      </div>

      <div className="grid gap-4">
        {modules.length === 0 ? (
          <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
            <p className="text-slate-500 text-sm">No lessons found in this course.</p>
          </div>
        ) : (
          modules.map((module) => (
            <Card key={module.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="font-semibold text-slate-900">{module.title}</h3>
                <Badge variant={module.lessons.length === 0 ? 'default' : 'secondary'}>
                  {module.lessons.length} lesson{module.lessons.length !== 1 ? 's' : ''}
                </Badge>
              </div>
              <div className="space-y-2">
                {module.lessons.map((lesson) => (
                  <LessonRow
                    key={lesson.id}
                    lesson={lesson}
                    profileId={profileId}
                    isActive={activeLessonId === lesson.id}
                    onComplete={() => markComplete(lesson.id)}
                  />
                ))}
              </div>
            </Card>
          ))
        )}
      </div>

      <MockIndicator message="Preview mode — playback data is mock." />
    </div>
  )
}
