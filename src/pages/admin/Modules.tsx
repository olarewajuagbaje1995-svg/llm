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
  getCourses,
  getModules,
  getLessons,
  getLessonResources,
} from '@/lib/data'
import type { Database } from '@/lib/database'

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
  const [moduleForm, setModuleForm] = React.useState<{ title: string; position: number }>({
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
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})

  React.useEffect(() => {
    loadProgrammes()
  }, [])

  async function loadProgrammes() {
    try {
      const { courses: data } = await getCourses()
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
      const { modules: modData } = await getModules(courseId)
      setSelectedCourseId(courseId)
      setModules(modData)
      const lessonsMap: Record<string, Lesson[]> = {}
      for (const m of modData) {
        const { lessons: lData } = await getLessons(m.id)
        lessonsMap[m.id] = lData
        for (const l of lData) {
          const { resources: rData } = await getLessonResources(l.id)
          // Resources are loaded but not displayed in this view; kept for future use.
          void rData
        }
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
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  function sortedModules() {
    return [...modules].sort((a, b) => a.position - b.position)
  }

  function sortedLessons(moduleId: string) {
    return [...(lessonsByModule[moduleId] ?? [])].sort((a, b) => a.position - b.position)
  }

  function moveModule(id: string, delta: number) {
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
  }

  function moveLesson(moduleId: string, id: string, delta: number) {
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
    setSaving(true)
    try {
      if (editingModule) {
        setModules((prev) =>
          prev.map((m) =>
            m.id === editingModule.id ? { ...m, title: moduleForm.title } : m,
          ),
        )
      } else {
        const newModule: Module = {
          id: 'module-' + Date.now(),
          course_id: selectedCourseId!,
          title: moduleForm.title,
          position: moduleForm.position,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        setModules((prev) => [...prev, newModule])
        setLessonsByModule((prev) => ({ ...prev, [newModule.id]: [] }))
      }
      setModuleOpen(false)
    } catch {
      setError('Failed to save module.')
    } finally {
      setSaving(false)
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
    setFormErrors({})
    setLessonOpen(true)
  }

  async function saveLesson() {
    if (!validateLessonForm()) return
    setSaving(true)
    try {
      const content =
        lessonForm.lesson_type === 'rich_text' ? lessonForm.content : { url: lessonForm.content }
      if (editingLesson) {
        setLessonsByModule((prev) => {
          const list = [...(prev[lessonModuleId] ?? [])]
          const idx = list.findIndex((l) => l.id === editingLesson!.id)
          if (idx >= 0) {
            list[idx] = {
              ...list[idx],
              title: lessonForm.title,
              slug: lessonForm.slug,
              lesson_type: lessonForm.lesson_type,
              content,
              duration_minutes: lessonForm.duration_minutes,
            }
          }
          return { ...prev, [lessonModuleId]: list }
        })
      } else {
        const newLesson: Lesson = {
          id: 'lesson-' + Date.now(),
          module_id: lessonModuleId,
          title: lessonForm.title,
          slug: lessonForm.slug,
          lesson_type: lessonForm.lesson_type,
          content,
          duration_minutes: lessonForm.duration_minutes,
          position: lessonForm.position,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        setLessonsByModule((prev) => ({
          ...prev,
          [lessonModuleId]: [...(prev[lessonModuleId] ?? []), newLesson],
        }))
      }
      setLessonOpen(false)
    } catch {
      setError('Failed to save lesson.')
    } finally {
      setSaving(false)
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
            disabled={saving || !selectedCourseId}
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
                        onClick={() =>
                          setModules((prev) => prev.filter((m) => m.id !== module.id))
                        }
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
                                  onClick={() =>
                                    setLessonsByModule((prev) => {
                                      const list = [...(prev[module.id] ?? [])]
                                      return {
                                        ...prev,
                                        [module.id]: list.filter((l) => l.id !== lesson.id),
                                      }
                                    })
                                  }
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
      >
        <form onSubmit={(e) => {
          e.preventDefault()
          saveModule()
        }}>
          <div className="space-y-4">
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
            <Button type="submit" disabled={saving} isLoading={saving}>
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
              onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
            />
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
