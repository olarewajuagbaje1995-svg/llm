import * as React from 'react'
import {
  Plus,
  Save,
  Trash2,
  ArrowUp,
  ArrowDown,
  Play,
  FileText,
  File,
  Link,
  Volume2,
  Image,
} from 'lucide-react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Input'
import { Badge, Alert } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'
import { Card } from '@/components/ui/Card'
import {
  getAdminCourses,
  getAdminModules,
  getAdminLessons,
  createModule,
  updateModule,
  deleteModule,
  createLesson,
  updateLesson,
  deleteLesson,
} from '@/lib/data'
import type { Database } from '@/lib/database'
import {
  extractYouTubeVideoId,
  buildYouTubeWatchUrl,
  buildYouTubeThumbnailUrl,
  isValidYouTubeVideoId,
  parseYouTubeContent,
} from '@/lib/youtube'

type Module = Database['public']['Tables']['modules']['Row']
type Lesson = Database['public']['Tables']['lessons']['Row']
type Course = Database['public']['Tables']['courses']['Row']
type LessonType = Lesson['lesson_type']

const LESSON_TYPE_LABELS: Record<LessonType, string> = {
  video: 'Video',
  rich_text: 'Rich text',
  pdf: 'PDF',
  slide: 'Slide',
  audio: 'Audio',
  image: 'Image',
  external_link: 'External link',
}

const LESSON_TYPE_ICONS: Record<LessonType, React.ElementType> = {
  video: Play,
  rich_text: FileText,
  pdf: File,
  slide: Image,
  audio: Volume2,
  image: Image,
  external_link: Link,
}

export function AdminModulesPage() {
  const [courses, setCourses] = React.useState<Course[]>([])
  const [selectedCourseId, setSelectedCourseId] = React.useState<string | null>(null)
  const [modules, setModules] = React.useState<Module[]>([])
  const [lessonsByModule, setLessonsByModule] = React.useState<Record<string, Lesson[]>>({})
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)

  // Module create/edit dialog
  const [moduleOpen, setModuleOpen] = React.useState(false)
  const [editingModule, setEditingModule] = React.useState<Module | null>(null)
  const [moduleForm, setModuleForm] = React.useState<{ title: string; position: number; course_id?: string }>({
    title: '',
    position: 0,
  })

  // Lesson create/edit dialog
  const [lessonOpen, setLessonOpen] = React.useState(false)
  const [editingLesson, setEditingLesson] = React.useState<Lesson | null>(null)
  const [lessonModuleId, setLessonModuleId] = React.useState<string>('')
  const [lessonForm, setLessonForm] = React.useState<{
    title: string
    slug: string
    lesson_type: LessonType
    content: string
    duration_minutes: number | null
    position: number
  }>({
    title: '',
    slug: '',
    lesson_type: 'rich_text',
    content: '',
    duration_minutes: null,
    position: 0,
  })
  const [youtubeVideoId, setYoutubeVideoId] = React.useState<string | null>(null)
  const [youtubeError, setYoutubeError] = React.useState<string | null>(null)
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})

  React.useEffect(() => {
    loadCourses()
  }, [])

  async function loadCourses() {
    try {
      const { courses: data, error } = await getAdminCourses()
      if (error) {
        setError(error)
        return
      }
      setCourses(data)
    } catch {
      setError('Failed to load courses.')
    } finally {
      setLoading(false)
    }
  }

  async function loadCourse(courseId: string) {
    setLoading(true)
    setError(null)
    try {
      const { modules: modData, error: modError } = await getAdminModules(courseId)
      if (modError) {
        setError(modError)
        return
      }
      setSelectedCourseId(courseId)
      setModules(modData)
      const lessonsMap: Record<string, Lesson[]> = {}
      for (const m of modData) {
        const { lessons: lData, error: lesError } = await getAdminLessons(m.id)
        if (lesError) {
          setError(lesError)
          return
        }
        lessonsMap[m.id] = lData
      }
      setLessonsByModule(lessonsMap)
    } catch {
      setError('Failed to load course content.')
    } finally {
      setLoading(false)
    }
  }

  function validateLessonForm(): boolean {
    const errors: Record<string, string> = {}
    if (!lessonForm.title?.trim()) errors.title = 'Title is required'
    if (!lessonForm.slug?.trim()) errors.slug = 'Slug is required'
    else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(lessonForm.slug))
      errors.slug = 'Use lowercase, numbers, and hyphens only'
    if (lessonForm.lesson_type === 'video') {
      const videoId = extractYouTubeVideoId(lessonForm.content)
      if (!videoId) {
        errors.content = 'Enter a valid YouTube URL (e.g. youtube.com/watch?v=... or youtu.be/...)'
      } else if (!isValidYouTubeVideoId(videoId)) {
        errors.content = 'Could not extract a YouTube video ID from that URL.'
      }
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  function handleYouTubeUrlChange(value: string) {
    setLessonForm({ ...lessonForm, content: value })
    const videoId = extractYouTubeVideoId(value)
    setYoutubeVideoId(videoId ?? null)
    setYoutubeError(videoId ? null : 'Not a valid YouTube URL')
  }

  function sortedModules() {
    return [...modules].sort((a, b) => a.position - b.position)
  }

  function sortedLessons(moduleId: string) {
    return [...(lessonsByModule[moduleId] ?? [])].sort((a, b) => a.position - b.position)
  }

  async function moveModule(id: string, delta: number) {
    const list = sortedModules()
    const idx = list.findIndex((m) => m.id === id)
    const target = idx + delta
    if (target < 0 || target >= list.length) return
    const [moving] = list.splice(idx, 1)
    list.splice(target, 0, moving)
    list.forEach((m, i) => {
      m.position = i
    })
    setModules(list)
    try {
      await Promise.all(
        list.map((m) => updateModule(m.id, { position: m.position } as never)),
      )
    } catch {
      // Non-fatal: reorder is reflected locally; reload will reconcile.
      void loadCourse(selectedCourseId!)
    }
  }

  async function moveLesson(moduleId: string, id: string, delta: number) {
    const list = sortedLessons(moduleId)
    const idx = list.findIndex((l) => l.id === id)
    const target = idx + delta
    if (target < 0 || target >= list.length) return
    const [moving] = list.splice(idx, 1)
    list.splice(target, 0, moving)
    list.forEach((l, i) => {
      l.position = i
    })
    setLessonsByModule((prev) => ({ ...prev, [moduleId]: list }))
    try {
      await Promise.all(
        list.map((l) => updateLesson(l.id, { position: l.position } as never)),
      )
    } catch {
      // Non-fatal: reorder is reflected locally; reload will reconcile.
      void loadCourse(selectedCourseId!)
    }
  }

  function handleKeydownModule(e: React.KeyboardEvent, id: string) {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      moveModule(id, -1)
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      moveModule(id, 1)
    }
  }

  function handleKeydownLesson(e: React.KeyboardEvent, moduleId: string, id: string) {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      moveLesson(moduleId, id, -1)
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      moveLesson(moduleId, id, 1)
    }
  }

  function openModuleCreate() {
    setEditingModule(null)
    setModuleForm({ title: '', position: sortedModules().length })
    setModuleOpen(true)
  }

  function openModuleEdit(module: Module) {
    setEditingModule(module)
    setModuleForm({ title: module.title, position: module.position })
    setModuleOpen(true)
  }

  async function saveModule() {
    if (!moduleForm.title.trim()) return
    if (!selectedCourseId) {
      setError('Select a course before creating a module.')
      return
    }
    setSaving(true)
    try {
      const payload = {
        course_id: selectedCourseId,
        title: moduleForm.title,
        position: moduleForm.position,
      }
      if (editingModule) {
        const { error } = await updateModule(editingModule.id, payload as never)
        if (error) throw new Error(error)
      } else {
        const { error } = await createModule(payload as never)
        if (error) throw new Error(error)
      }
      setModuleOpen(false)
      await loadCourse(selectedCourseId)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save module.')
    } finally {
      setSaving(false)
    }
  }

  async function removeModule(module: Module) {
    if (!window.confirm(`Delete module "${module.title}"?`)) return
    try {
      const { error } = await deleteModule(module.id)
      if (error) throw new Error(error)
      await loadCourse(selectedCourseId!)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete module.')
    }
  }

  function openLessonCreate(moduleId: string) {
    setEditingLesson(null)
    setLessonModuleId(moduleId)
    setLessonForm({
      title: '',
      slug: '',
      lesson_type: 'rich_text',
      content: '',
      duration_minutes: null,
      position: sortedLessons(moduleId).length,
    })
    setYoutubeVideoId(null)
    setYoutubeError(null)
    setFormErrors({})
    setLessonOpen(true)
  }

  function openLessonEdit(lesson: Lesson, moduleId: string) {
    setEditingLesson(lesson)
    setLessonModuleId(moduleId)
    setLessonForm({
      title: lesson.title,
      slug: lesson.slug,
      lesson_type: lesson.lesson_type,
      content:
        typeof lesson.content === 'string' ? lesson.content : JSON.stringify(lesson.content),
      duration_minutes: lesson.duration_minutes,
      position: lesson.position,
    })
    const parsed = lesson.lesson_type === 'video' ? parseYouTubeContent(lesson.content) : null
    setYoutubeVideoId(parsed?.videoId ?? null)
    setYoutubeError(null)
    setFormErrors({})
    setLessonOpen(true)
  }

  async function saveLesson() {
    if (!validateLessonForm()) return
    setSaving(true)
    try {
      let content: unknown
      if (lessonForm.lesson_type === 'rich_text') {
        content = lessonForm.content
      } else if (lessonForm.lesson_type === 'video') {
        const videoId = extractYouTubeVideoId(lessonForm.content)
        content = videoId ? { url: lessonForm.content, video_id: videoId } : { url: lessonForm.content }
      } else {
        content = { url: lessonForm.content }
      }
      const payload = {
        module_id: lessonModuleId,
        title: lessonForm.title,
        slug: lessonForm.slug,
        lesson_type: lessonForm.lesson_type,
        content,
        duration_minutes: lessonForm.duration_minutes,
        position: lessonForm.position,
      }
      if (editingLesson) {
        const { error } = await updateLesson(editingLesson.id, payload as never)
        if (error) throw new Error(error)
      } else {
        const { error } = await createLesson(payload as never)
        if (error) throw new Error(error)
      }
      setLessonOpen(false)
      await loadCourse(selectedCourseId!)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save lesson.')
    } finally {
      setSaving(false)
    }
  }

  async function removeLesson(_moduleId: string, lesson: Lesson) {
    if (!window.confirm(`Delete lesson "${lesson.title}"?`)) return
    try {
      const { error } = await deleteLesson(lesson.id)
      if (error) throw new Error(error)
      await loadCourse(selectedCourseId!)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete lesson.')
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Modules &amp; Lessons" title="Loading modules…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Modules &amp; Lessons"
        title="Modules &amp; Lessons"
        description="Build course structures. Use arrow keys to reorder modules and lessons."
        actions={
          <Button
            onClick={openModuleCreate}
            leftIcon={<Plus className="h-4 w-4" />}
            disabled={saving}
          >
            New module
          </Button>
        }
      />

      {error && <Alert variant="error" title="Error" onDismiss={() => setError(null)}>{error}</Alert>}

      <Select
        label="Course"
        required
        value={selectedCourseId ?? ''}
        onChange={(e) => {
          const id = e.target.value || null
          setSelectedCourseId(id)
          if (id) loadCourse(id)
        }}
        disabled={loading || saving}
      >
        <option value="">Select a course</option>
        {courses.map((c) => (
          <option key={c.id} value={c.id}>{c.title}</option>
        ))}
      </Select>

      {!selectedCourseId && (
        <div className="border border-dashed border-slate-200 rounded-xl bg-slate-50 p-16 text-center">
          <p className="text-slate-500 text-sm">Select a course to build its modules and lessons.</p>
        </div>
      )}

      {selectedCourseId && (
        <div className="space-y-4">
          {sortedModules().length === 0 ? (
            <p className="text-slate-500 text-sm">No modules yet. Add your first module.</p>
          ) : (
            sortedModules().map((module) => (
                <Card key={module.id} className="border-slate-200">
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div
                      className="flex items-center gap-3 flex-1 min-w-0"
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => handleKeydownModule(e, module.id)}
                      aria-label={`Module ${module.position + 1}: ${module.title}, reorder with arrow keys`}
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 shrink-0">
                        <span className="text-sm font-medium">{module.position + 1}</span>
                      </div>
                      <h3 className="font-semibold text-navy-900 truncate min-w-0">
                        {module.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openModuleEdit(module)}
                        aria-label={`Edit module ${module.title}`}
                      >
                        <Save className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => moveModule(module.id, -1)}
                        disabled={module.position === 0}
                        aria-label="Move up"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => moveModule(module.id, 1)}
                        disabled={module.position === sortedModules().length - 1}
                        aria-label="Move down"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => removeModule(module)}
                        aria-label="Delete module"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="border-t border-slate-100 bg-slate-50/50">
                    <div className="flex items-center justify-between gap-3 p-3">
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Lessons
                      </span>
                      <Button
                        size="sm"
                        onClick={() => openLessonCreate(module.id)}
                        leftIcon={<Plus className="h-3 w-3" />}
                      >
                        Add lesson
                      </Button>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {sortedLessons(module.id).length === 0 ? (
                        <div className="p-4 text-center text-slate-400 text-sm">
                          No lessons yet.
                        </div>
                      ) : (
                        sortedLessons(module.id).map((lesson) => {
                          const Icon =
                            LESSON_TYPE_ICONS[lesson.lesson_type as LessonType] || File
                          return (
                            <div
                              key={lesson.id}
                              className="flex items-center justify-between gap-3 p-3 hover:bg-slate-100 transition-colors relative"
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) =>
                                handleKeydownLesson(e, module.id, lesson.id)
                              }
                              aria-label={`Lesson ${lesson.title}, reorder with arrow keys`}
                            >
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-200 text-slate-700 shrink-0">
                                  <Icon className="h-3.5 w-3.5" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-medium text-navy-900 truncate min-w-0">
                                      {lesson.title}
                                    </h4>
                                    <Badge variant="default" className="ml-1">
                                      {lesson.lesson_type}
                                    </Badge>
                                    {lesson.duration_minutes != null && (
                                      <span className="text-xs text-slate-500">
                                        {lesson.duration_minutes} min
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-slate-500 truncate max-w-[300px]">
                                    {lesson.slug}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openLessonEdit(lesson, module.id)}
                                  aria-label={`Edit lesson ${lesson.title}`}
                                >
                                  <Save className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => moveLesson(module.id, lesson.id, -1)}
                                  disabled={lesson.position === 0}
                                  aria-label="Move up"
                                >
                                  <ArrowUp className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => moveLesson(module.id, lesson.id, 1)}
                                  disabled={lesson.position === sortedLessons(module.id).length - 1}
                                  aria-label="Move down"
                                >
                                  <ArrowDown className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  onClick={() => removeLesson(module.id, lesson)}
                                  aria-label="Delete lesson"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                              <div className="absolute inset-0" />
                            </div>
                          )
                        })
                      )}
                    </div>
                  </div>
                </Card>
              )
            )
          )}
        </div>
      )}

      {/* Module dialog */}
      <Dialog
        open={moduleOpen}
        onDismiss={() => setModuleOpen(false)}
        title={editingModule ? 'Edit module' : 'New module'}
        description="Give the module a title and position."
        className="max-w-2xl"
      >
        <form onSubmit={(e) => {
          e.preventDefault()
          saveModule()
        }}>
          <div className="space-y-4">
            {!selectedCourseId && (
              <Select
                label="Course"
                required
                value={moduleForm.course_id ?? ''}
                onChange={(e) => {
                  const id = e.target.value
                  setModuleForm({ ...moduleForm, course_id: id })
                  if (id) {
                    setSelectedCourseId(id)
                    void loadCourse(id)
                  }
                }}
              >
                <option value="">Select a course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </Select>
            )}
            <Input
              label="Title"
              required
              value={moduleForm.title}
              onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
            />
            <Input
              label="Position"
              type="number"
              value={String(moduleForm.position)}
              onChange={(e) =>
                setModuleForm({ ...moduleForm, position: Number(e.target.value) || 0 })
              }
            />
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModuleOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !selectedCourseId} isLoading={saving}>
              Save module
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Lesson dialog */}
      <Dialog
        open={lessonOpen}
        onDismiss={() => setLessonOpen(false)}
        title={editingLesson ? 'Edit lesson' : 'New lesson'}
        description="Configure the lesson content and type."
        className="max-w-2xl"
      >
        <form onSubmit={(e) => {
          e.preventDefault()
          saveLesson()
        }}>
          <div className="space-y-4">
            <Input
              label="Title"
              required
              value={lessonForm.title}
              onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
              error={formErrors.title}
            />
            <Input
              label="Slug"
              required
              value={lessonForm.slug}
              onChange={(e) => setLessonForm({ ...lessonForm, slug: e.target.value })}
              error={formErrors.slug}
              helperText="Lowercase, numbers, hyphens only"
            />
            <Select
              label="Lesson type"
              required
              value={lessonForm.lesson_type}
              onChange={(e) =>
                setLessonForm({ ...lessonForm, lesson_type: e.target.value as LessonType })
              }
            >
              {Object.entries(LESSON_TYPE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </Select>
            <Input
              label="Content (URL or text)"
              value={lessonForm.content}
              onChange={(e) => handleYouTubeUrlChange(e.target.value)}
              error={formErrors.content}
              helperText={
                lessonForm.lesson_type === 'video'
                  ? 'YouTube URL (youtube.com/watch?v=..., youtu.be/...)'
                  : 'URL or rich text content'
              }
            />
            {lessonForm.lesson_type === 'video' && (
              <div className="space-y-3">
                {youtubeVideoId && (
                  <div className="flex flex-col items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-navy-900 uppercase tracking-wide">
                        YouTube video ID
                      </span>
                      <code className="text-xs text-slate-600 truncate max-w-xs">
                        {youtubeVideoId}
                      </code>
                    </div>
                    <a
                      href={buildYouTubeWatchUrl(youtubeVideoId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-gold-600 hover:underline"
                    >
                      Open on YouTube
                    </a>
                    <div
                      className="relative w-full aspect-video rounded-lg overflow-hidden border border-slate-200 bg-white"
                    >
                      <img
                        src={buildYouTubeThumbnailUrl(youtubeVideoId)}
                        alt="YouTube thumbnail"
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  </div>
                )}
                {youtubeError && (
                  <p className="text-sm text-error">{youtubeError}</p>
                )}
              </div>
            )}
            <Input
              label="Duration (minutes)"
              type="number"
              value={lessonForm.duration_minutes != null ? String(lessonForm.duration_minutes) : ''}
              onChange={(e) => {
                const v = e.target.value
                setLessonForm({
                  ...lessonForm,
                  duration_minutes: v === '' ? null : Number(v),
                })
              }}
            />
            <Input
              label="Position"
              type="number"
              value={String(lessonForm.position)}
              onChange={(e) =>
                setLessonForm({ ...lessonForm, position: Number(e.target.value) || 0 })
              }
            />
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setLessonOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} isLoading={saving}>
              Save lesson
            </Button>
          </div>
        </form>
      </Dialog>
    </PageLayout>
  )
}
