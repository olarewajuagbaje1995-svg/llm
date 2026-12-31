import * as React from 'react'
import { useParams } from 'react-router-dom'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Plus, Trash2, Edit2, FileText } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'
import { Card } from '@/components/ui/Card'
import {
  getAssessments,
  getAdminAssessmentScenarios,
  createAssessmentScenario,
  updateAssessmentScenario,
  deleteAssessmentScenario,
} from '@/lib/data'
import type { Database } from '@/lib/database'

type AssessmentScenario = Database['public']['Tables']['assessment_scenarios']['Row']
type Assessment = Database['public']['Tables']['assessments']['Row']

const TYPE_LABELS: Record<string, string> = {
  multiple_choice: 'Multiple choice',
  short_answer: 'Short answer',
  case_study: 'Case study',
}

export function AdminScenariosPage() {
  const { assessmentId: routeAssessmentId } = useParams<{ assessmentId?: string }>()
  const [assessments, setAssessments] = React.useState<Assessment[]>([])
  const [assessmentId, setAssessmentId] = React.useState<string | null>(
    routeAssessmentId ?? null,
  )
  const [scenarios, setScenarios] = React.useState<AssessmentScenario[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<AssessmentScenario | null>(null)
  const [form, setForm] = React.useState<Partial<AssessmentScenario>>({})
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    loadAssessments()
  }, [])

  async function loadAssessments() {
    setLoading(true)
    setError(null)
    try {
      const { assessments: data } = await getAssessments()
      setAssessments(data)
      if (data.length > 0 && !assessmentId) {
        setAssessmentId(data[0].id)
      }
    } catch {
      setError('Failed to load assessments.')
    } finally {
      setLoading(false)
    }
  }

  async function loadScenarios() {
    if (!assessmentId) return
    setError(null)
    try {
      const { scenarios: data, error } = await getAdminAssessmentScenarios(assessmentId)
      if (error) {
        setError(error)
        return
      }
      setScenarios(data)
    } catch {
      setError('Failed to load scenarios.')
    }
  }

  React.useEffect(() => {
    loadScenarios()
  }, [assessmentId])

  function openCreate() {
    setEditing(null)
    setForm({
      assessment_id: assessmentId ?? '',
      title: '',
      prompt: '',
      scenario_type: 'multiple_choice',
      points: 1,
      position: scenarios.length + 1,
    })
    setFormErrors({})
    setOpen(true)
  }

  function openEdit(scenario: AssessmentScenario) {
    setEditing(scenario)
    setForm({ ...scenario })
    setFormErrors({})
    setOpen(true)
  }

  async function saveScenario() {
    const errors: Record<string, string> = {}
    if (!form.title?.trim()) errors.title = 'Title is required'
    if (!form.prompt?.trim()) errors.prompt = 'Prompt is required'
    if (form.points == null || form.points < 1) errors.points = 'Points must be at least 1'
    setFormErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    try {
      const payload = {
        assessment_id: assessmentId ?? '',
        title: form.title,
        prompt: form.prompt,
        scenario_type: form.scenario_type,
        points: form.points,
        position: form.position,
      }
      if (editing) {
        const { error } = await updateAssessmentScenario(editing.id, payload as never)
        if (error) throw new Error(error)
      } else {
        const { error } = await createAssessmentScenario(payload as never)
        if (error) throw new Error(error)
      }
      setOpen(false)
      await loadScenarios()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save scenario.')
    } finally {
      setSaving(false)
    }
  }

  async function removeScenario(scenario: AssessmentScenario) {
    if (!window.confirm(`Remove scenario "${scenario.title}"?`)) return
    try {
      const { error } = await deleteAssessmentScenario(scenario.id)
      if (error) throw new Error(error)
      await loadScenarios()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to remove scenario.')
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Scenarios" title="Loading assessments…" />
        <div className="flex h-full flex-col items-center justify-center text-slate-500">
          <FileText className="h-12 w-12 shrink-0 text-slate-400 mb-3" />
          <p className="text-sm">Loading assessments…</p>
        </div>
      </PageLayout>
    )
  }

  if (!assessmentId || assessments.length === 0) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Scenarios" title="Scenarios" description="Author three-scenario assessment items." />
        <div className="flex h-full flex-col items-center justify-center text-slate-500">
          <FileText className="h-12 w-12 shrink-0 text-slate-400 mb-3" />
          <p className="text-sm">No assessments available.</p>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Scenarios"
        title="Scenarios"
        description="Author three-scenario assessment items."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} disabled={saving}>
            New scenario
          </Button>
        }
      />

      {error && (
        <div
          className="rounded-lg border border-error/20 bg-errorLight p-4 text-error-dark text-sm"
        >
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <div className="relative flex-1 w-full sm:w-[300px]">
          <Select
            label="Assessment"
            value={assessmentId ?? ''}
            onChange={(e) => setAssessmentId(e.target.value || null)}
          >
            {assessments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {scenarios.length === 0 ? (
          <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
            <p className="text-slate-500 text-sm">No scenarios yet. Author your first scenario.</p>
          </div>
        ) : (
          scenarios.map((scenario) => (
            <Card key={scenario.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-semibold text-navy-900">{scenario.title}</h3>
                  <p className="text-xs text-slate-500 truncate max-w-[220px]">
                    {scenario.prompt}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(scenario)} aria-label={`Edit ${scenario.title}`}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => removeScenario(scenario)} aria-label={`Remove ${scenario.title}`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                <div>
                  <p className="text-xs text-slate-500">Type</p>
                  <p className="text-navy-900">{TYPE_LABELS[scenario.scenario_type] || scenario.scenario_type}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Points</p>
                  <p className="text-navy-900">{scenario.points}</p>
                </div>
              </div>
              <div className="flex items-center justify-between mb-2">
                <Badge variant="default">{scenario.position}</Badge>
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog
        open={open}
        onDismiss={() => setOpen(false)}
        title={editing ? 'Edit scenario' : 'New scenario'}
        description={editing ? 'Update scenario details.' : 'Create a new assessment scenario.'}
        className="max-w-2xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); saveScenario() }}>
          <div className="space-y-4">
            <Input
              label="Title"
              required
              value={form.title ?? ''}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              error={formErrors.title}
            />
            <Input
              label="Prompt"
              required
              value={form.prompt ?? ''}
              onChange={(e) => setForm({ ...form, prompt: e.target.value })}
              error={formErrors.prompt}
              helperText="The scenario question or case presented to the learner"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <select
                value={form.scenario_type ?? 'multiple_choice'}
                onChange={(e) => setForm({ ...form, scenario_type: e.target.value })}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-warm-500 focus:border-transparent outline-none"
              >
                <option value="multiple_choice">Multiple choice</option>
                <option value="short_answer">Short answer</option>
                <option value="case_study">Case study</option>
              </select>
              <Input
                label="Points"
                type="number"
                required
                value={form.points != null ? String(form.points) : ''}
                onChange={(e) => setForm({ ...form, points: e.target.value === '' ? undefined : Number(e.target.value) })}
                error={formErrors.points}
              />
            </div>
            <Input
              label="Position"
              type="number"
              value={form.position != null ? String(form.position) : ''}
              onChange={(e) => setForm({ ...form, position: e.target.value === '' ? undefined : Number(e.target.value) })}
            />
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} isLoading={saving}>
              {editing ? 'Save changes' : 'Create scenario'}
            </Button>
          </div>
        </form>
      </Dialog>
    </PageLayout>
  )
}
