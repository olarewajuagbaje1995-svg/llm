import * as React from 'react'
import { Plus, Trash2, Save } from 'lucide-react'
import { PageLayout, PageHeader } from '@/components/layouts'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Badge, Alert } from '@/components/ui/Badge'
import { Dialog } from '@/components/ui/Dialog'
import { Card } from '@/components/ui/Card'
import {
  getCohorts,
  createCohort,
  updateCohort,
  deleteCohort,
  getAdminProgrammes,
} from '@/lib/data'
import type { Database } from '@/lib/database'

type Cohort = Database['public']['Tables']['cohorts']['Row']
type CohortStatus = Cohort['status']

const STATUS_LABELS: Record<CohortStatus, string> = {
  open: 'Open',
  closed: 'Closed',
  archived: 'Archived',
}

interface CohortFormData {
  programme_id: string
  name: string
  slug: string
  start_date: string | null
  end_date: string | null
  capacity: number | null
  status: CohortStatus
  schedule_days: string[]
  schedule_start_time: string
  schedule_end_time: string
  schedule_timezone: string
  schedule_cadence: 'daily' | 'weekly' | 'biweekly' | 'custom'
}

const DAYS_OF_WEEK = [
  { value: 'monday', label: 'Monday' },
  { value: 'tuesday', label: 'Tuesday' },
  { value: 'wednesday', label: 'Wednesday' },
  { value: 'thursday', label: 'Thursday' },
  { value: 'friday', label: 'Friday' },
  { value: 'saturday', label: 'Saturday' },
  { value: 'sunday', label: 'Sunday' },
]

const TIMEZONES = [
  { value: 'Africa/Lagos', label: 'West Africa Time (WAT)' },
  { value: 'Africa/Nairobi', label: 'East Africa Time (EAT)' },
  { value: 'UTC', label: 'Coordinated Universal Time (UTC)' },
]

function scheduleToJson(form: CohortFormData): unknown {
  return {
    days: form.schedule_days,
    start_time: form.schedule_start_time,
    end_time: form.schedule_end_time,
    timezone: form.schedule_timezone,
    cadence: form.schedule_cadence,
  }
}

function jsonToSchedule(raw: unknown): Partial<CohortFormData> {
  const safe: Record<string, unknown> = {}
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : (raw ?? {})
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      Object.assign(safe, parsed)
    }
  } catch {
    // Keep empty safe object on parse failure
  }
  return {
    schedule_days: Array.isArray(safe.days) ? (safe.days as string[]) : [],
    schedule_start_time: typeof safe.start_time === 'string' ? (safe.start_time as string) : '09:00',
    schedule_end_time: typeof safe.end_time === 'string' ? (safe.end_time as string) : '17:00',
    schedule_timezone: typeof safe.timezone === 'string' ? (safe.timezone as string) : 'UTC',
    schedule_cadence:
      safe.cadence === 'daily' || safe.cadence === 'weekly' || safe.cadence === 'biweekly' || safe.cadence === 'custom'
        ? (safe.cadence as 'daily' | 'weekly' | 'biweekly' | 'custom')
        : 'weekly',
  }
}

export function AdminCohortsPage() {
  const [cohorts, setCohorts] = React.useState<Cohort[]>([])
  const [programmes, setProgrammes] = React.useState<{ id: string; title: string }[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Cohort | null>(null)
  const [form, setForm] = React.useState<CohortFormData>({
    programme_id: '',
    name: '',
    slug: '',
    start_date: null,
    end_date: null,
    capacity: null,
    status: 'open',
    schedule_days: [],
    schedule_start_time: '09:00',
    schedule_end_time: '17:00',
    schedule_timezone: 'UTC',
    schedule_cadence: 'weekly',
  })
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    loadCohorts()
  }, [])

  async function loadCohorts() {
    setLoading(true)
    setError(null)
    try {
      const [cohortsResult, programmesResult] = await Promise.all([
        getCohorts(),
        getAdminProgrammes(),
      ])
      setCohorts(cohortsResult.cohorts)
      if (programmesResult.error) {
        setError(programmesResult.error)
        return
      }
      setProgrammes(programmesResult.programmes.map((p) => ({ id: p.id, title: p.title })))
    } catch {
      setError('Failed to load cohorts.')
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm({
      programme_id: '',
      name: '',
      slug: '',
      start_date: null,
      end_date: null,
      capacity: null,
      status: 'open',
      schedule_days: [],
      schedule_start_time: '09:00',
      schedule_end_time: '17:00',
      schedule_timezone: 'UTC',
      schedule_cadence: 'weekly',
    })
    setFormErrors({})
    setOpen(true)
  }

  function openEdit(cohort: Cohort) {
    setEditing(cohort)
    const schedule = jsonToSchedule(cohort.schedule_json)
    setForm({
      programme_id: cohort.programme_id,
      name: cohort.name,
      slug: cohort.slug,
      start_date: cohort.start_date ?? null,
      end_date: cohort.end_date ?? null,
      capacity: cohort.capacity ?? null,
      status: cohort.status,
      schedule_days: schedule.schedule_days ?? [],
      schedule_start_time: schedule.schedule_start_time ?? '09:00',
      schedule_end_time: schedule.schedule_end_time ?? '17:00',
      schedule_timezone: schedule.schedule_timezone ?? 'UTC',
      schedule_cadence: schedule.schedule_cadence ?? 'weekly',
    })
    setFormErrors({})
    setOpen(true)
  }

  async function saveCohort() {
    if (!form.name?.trim()) {
      setFormErrors({ ...formErrors, name: 'Name is required' })
      return
    }
    if (!form.slug?.trim()) {
      setFormErrors({ ...formErrors, slug: 'Slug is required' })
      return
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) {
      setFormErrors({ ...formErrors, slug: 'Use lowercase, numbers, and hyphens only' })
      return
    }
    setSaving(true)
    try {
      const payload = {
        programme_id: form.programme_id,
        name: form.name,
        slug: form.slug,
        start_date: form.start_date,
        end_date: form.end_date,
        capacity: form.capacity,
        status: form.status,
        schedule_json: scheduleToJson(form),
        capacity_checked: false,
      }
      if (editing) {
        const { error } = await updateCohort(editing.id, payload as never)
        if (error) throw new Error(error)
      } else {
        const { error } = await createCohort(payload as never)
        if (error) throw new Error(error)
      }
      setOpen(false)
      await loadCohorts()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save cohort.')
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(cohort: Cohort, nextStatus: CohortStatus) {
    try {
      const { error } = await updateCohort(cohort.id, { status: nextStatus } as never)
      if (error) throw new Error(error)
      await loadCohorts()
    } catch {
      setError('Failed to update cohort status.')
    }
  }

  async function removeCohort(cohort: Cohort) {
    if (!window.confirm(`Archive cohort "${cohort.name}"?`)) return
    try {
      const { error } = await deleteCohort(cohort.id)
      if (error) throw new Error(error)
      await loadCohorts()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to archive cohort.')
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <PageHeader eyebrow="Cohorts" title="Loading cohorts…" />
        <div className="flex h-full items-center justify-center text-slate-500">
          Loading cohorts…
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Cohorts"
        title="Cohorts"
        description="Manage student cohorts, schedules and capacity."
        actions={
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />} disabled={saving}>
            New cohort
          </Button>
        }
      />

      {error && (
        <Alert variant="error" title="Error" onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {cohorts.length === 0 ? (
          <div className="col-span-full border border-dashed border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
            <p className="text-slate-500 text-sm">No cohorts yet. Create your first cohort.</p>
          </div>
        ) : (
          cohorts.map((cohort) => (
            <Card key={cohort.id} className="hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-semibold text-navy-900">{cohort.name}</h3>
                  <p className="text-xs text-slate-500 truncate max-w-[220px]">{cohort.slug}</p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(cohort)}
                    aria-label={`Edit ${cohort.name}`}
                  >
                    <Save className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCohort(cohort)}
                    aria-label={`Archive ${cohort.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                <div>
                  <p className="text-xs text-slate-500">Programme</p>
                  <p className="text-slate-900 truncate">{programmes.find((p) => p.id === cohort.programme_id)?.title ?? cohort.programme_id}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Starts</p>
                  <p className="text-slate-900">{cohort.start_date || '—'}</p>
                </div>
              </div>
              <div className="flex items-center justify-between mb-2">
                <Badge variant={cohort.status === 'open' ? 'success' : 'default'}>
                  {STATUS_LABELS[cohort.status]}
                </Badge>
                <span className="text-xs text-slate-500">
                  Capacity: {cohort.capacity ?? '—'}
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    toggleStatus(cohort, cohort.status === 'open' ? 'closed' : 'open')
                  }
                  disabled={cohort.status === 'archived'}
                >
                  {cohort.status === 'open' ? 'Close' : 'Reopen'}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => removeCohort(cohort)}
                  disabled={cohort.status === 'archived'}
                >
                  Archive
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog
        open={open}
        onDismiss={() => setOpen(false)}
        title={editing ? 'Edit cohort' : 'New cohort'}
        description={editing ? 'Update cohort details.' : 'Create a new student cohort.'}
        className="max-w-2xl"
      >
        <form onSubmit={(e) => { e.preventDefault(); saveCohort() }}>
          <div className="space-y-4">
            <Select
              label="Programme"
              required
              value={form.programme_id}
              onChange={(e) => setForm({ ...form, programme_id: e.target.value })}
              error={formErrors.programme_id}
            >
              <option value="">Select a programme</option>
              {programmes.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </Select>
            <Input
              label="Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={formErrors.name}
            />
            <Input
              label="Slug"
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              error={formErrors.slug}
              helperText="Lowercase, numbers, hyphens only"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Start date"
                type="date"
                value={form.start_date ?? ''}
                onChange={(e) => setForm({ ...form, start_date: e.target.value || null })}
              />
              <Input
                label="End date"
                type="date"
                value={form.end_date ?? ''}
                onChange={(e) => setForm({ ...form, end_date: e.target.value || null })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Capacity"
                type="number"
                value={form.capacity != null ? String(form.capacity) : ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm({ ...form, capacity: e.target.value === '' ? null : Number(e.target.value) })
                }
              />
              <SelectCohortStatus
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as CohortStatus })}
              />
            </div>
            <fieldset className="border border-slate-200 rounded-lg p-4">
              <legend className="text-xs font-semibold text-slate-600 px-2">Session schedule</legend>
              <div className="mt-3 space-y-3">
                <p className="text-xs text-slate-500">Days of week</p>
                <div className="grid grid-cols-7 gap-1">
                  {DAYS_OF_WEEK.map((day) => (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => {
                        const next = form.schedule_days.includes(day.value)
                          ? form.schedule_days.filter((d) => d !== day.value)
                          : [...form.schedule_days, day.value]
                        setForm({ ...form, schedule_days: next })
                      }}
                      aria-pressed={form.schedule_days.includes(day.value)}
                      className={`flex flex-col items-center gap-1 px-2 py-2 rounded-lg border text-sm transition-colors ${
                        form.schedule_days.includes(day.value)
                          ? 'bg-warm-100 border-warm-500 text-warm-800'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-xs">{day.label.slice(0, 2)}</span>
                    </button>
                  ))}
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Input
                    label="Start time"
                    type="time"
                    value={form.schedule_start_time}
                    onChange={(e) => setForm({ ...form, schedule_start_time: e.target.value })}
                  />
                  <Input
                    label="End time"
                    type="time"
                    value={form.schedule_end_time}
                    onChange={(e) => setForm({ ...form, schedule_end_time: e.target.value })}
                  />
                  <Select
                    label="Timezone"
                    value={form.schedule_timezone}
                    onChange={(e) => setForm({ ...form, schedule_timezone: e.target.value })}
                  >
                    {TIMEZONES.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </Select>
                  <Select
                    label="Cadence"
                    value={form.schedule_cadence}
                    onChange={(e) => setForm({ ...form, schedule_cadence: e.target.value as CohortFormData['schedule_cadence'] })}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Biweekly</option>
                    <option value="custom">Custom</option>
                  </Select>
                </div>
              </div>
            </fieldset>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} isLoading={saving}>
              {editing ? 'Save changes' : 'Create cohort'}
            </Button>
          </div>
        </form>
      </Dialog>

    </PageLayout>
  )
}

function SelectCohortStatus({
  value,
  onChange,
}: {
  value: CohortStatus
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void
}) {
  return (
    <select
      className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
      value={value}
      onChange={onChange}
    >
      <option value="open">Open</option>
      <option value="closed">Closed</option>
      <option value="archived">Archived</option>
    </select>
  )
}
