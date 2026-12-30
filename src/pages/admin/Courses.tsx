import * as React from 'react'
import { Plus, Trash2, Save } from 'lucide-react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge, Alert } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'
import { Card } from '@/components/ui/Card'
import { getProgrammes, getCourses } from '@/lib/data'
import type { Database } from '@/lib/database'

type Course = Database['public']['Tables']['courses']['Row']
type Status = 'draft' | 'published' | 'archived'

const STATUS_LABELS: Record<Status, string> = {
  draft: 'Draft',
  published: 'Published',
  archived: 'Archived',
}

const STATUS_VARIANTS: Record<Status, BadgeProps['variant']> = {
  draft: 'default',
  published: 'success',
  archived: 'outline',
}

interface BadgeProps {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'outline'
}

export function AdminCoursesPage() {
  const [programmes, setProgrammes] = React.useState<{ id: string; title: string }[]>([])
  const [courses, setCourses] = React.useState<Course[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Course | null>(null)
  const [form, setForm] = React.useState<Partial<Course>>({})
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    setError(null)
    try {
      const { programmes: progData } = await getProgrammes()
      setProgrammes(progData.map((p) => ({ id: p.id, title: p.title })))
      const { courses: courseData } = await getCourses()
      setCourses(courseData)
    } catch {
      setError('Failed to load courses.')
    } finally {
      setLoading(false)
    }
  }

  function validateForm(): boolean {
    const errors: Record<string, string> = {}
    if (!form.title?.trim()) errors.title = 'Title is required'
    if (!form.slug?.trim()) errors.slug = 'Slug is required'
    else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug))
      errors.slug = 'Use lowercase, numbers, and hyphens only'
    if (!form.programme_id) errors.programme_id = 'Programme is required'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  function openCreate() {
    setEditing(null)
    setForm({ title: '', slug: '', description: '', status: 'draft', programme_id: '' })
    setFormErrors({})
    setOpen(true)
  }

  function openEdit(course: Course) {
    setEditing(course)
    setForm({ ...course })
    setFormErrors({})
    setOpen(true)
  }

  async function saveCourse() {
    if (!validateForm()) return
    setSaving(true)
    try {
      if (editing) {
        setCourses((prev) =>
          prev.map((c) => (c.id === editing.id ? { ...editing, ...form } : c)),
        )
      } else {
        const newCourse: Course = {
          ...(form as Omit<Course, 'id'>),
          id: 'course-' + Date.now(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        setCourses((prev) => [newCourse, ...prev])
      }
      setOpen(false)
      await loadData()
    } catch {
      setError('Failed to save course.')
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(course: Course, nextStatus: Status) {
    try {
      setCourses((prev) =>
        prev.map((c) => (c.id === course.id ? { ...c, status: nextStatus } : c)),
      )
    } catch {
      setError('Failed to update status.')
    }
  }

  function programmeTitle(programmeId: string) {
    const p = programmes.find((p) => p.id === programmeId)
    return p ? p.title : 'Unknown programme'
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Courses" title="Loading courses…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading courses…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Courses"
        title="Courses"
        description="Create and manage courses within programmes."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} disabled={saving}>
            New course
          </Button>
        }
      />

      {error && (
        <Alert variant="error" title="Error" onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {courses.length === 0 ? (
          <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
            <p className="text-slate-500 text-sm">No courses yet. Create your first course.</p>
          </div>
        ) : (
          courses.map((course) => (
            <Card key={course.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-semibold text-navy-900">{course.title}</h3>
                  <p className="text-xs text-slate-500 truncate max-w-[220px]">
                    {course.slug}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(course)}
                    aria-label={`Edit ${course.title}`}
                  >
                    <Save className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleStatus(course, 'archived')}
                    aria-label={`Archive ${course.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {course.description && (
                <p className="text-sm text-slate-600 line-clamp-2 mb-3">{course.description}</p>
              )}
              <div className="flex items-center justify-between mb-2">
                <Badge variant={STATUS_VARIANTS[course.status as Status]}>
                  {STATUS_LABELS[course.status as Status]}
                </Badge>
                <span className="text-xs text-slate-500">{programmeTitle(course.programme_id)}</span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    toggleStatus(
                      course,
                      course.status === 'published' ? 'draft' : 'published',
                    )}
                  disabled={course.status === 'archived'}
                >
                  {course.status === 'published' ? 'Unpublish' : 'Publish'}
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog open={open} onDismiss={() => setOpen(false)} title={editing ? 'Edit course' : 'New course'} description={editing ? 'Update course details.' : 'Create a new course.'}>
        <form onSubmit={(e) => { e.preventDefault(); saveCourse() }}>
          <div className="space-y-4">
            <Input
              label="Programme"
              required
              value={form.programme_id ?? ''}
              onChange={(e) => setForm({ ...form, programme_id: e.target.value })}
              error={formErrors.programme_id}
            />
            <Input
              label="Title"
              required
              value={form.title ?? ''}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              error={formErrors.title}
            />
            <Input
              label="Slug"
              required
              value={form.slug ?? ''}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              error={formErrors.slug}
              helperText="Lowercase, numbers, and hyphens only"
            />
            <Input
              label="Description"
              value={form.description ?? ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} isLoading={saving}>
              {editing ? 'Save changes' : 'Create course'}
            </Button>
          </div>
        </form>
      </Dialog>
    </PageLayout>
  )
}
