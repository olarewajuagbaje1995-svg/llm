import * as React from 'react'
import { PageLayout, PageHeader } from '@/components/layouts'
import {
  Settings,
  School,
  ShieldCheck,
  Mail,
  Phone,
  Building,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'

interface SettingRow {
  key: string
  label: string
  description: string
  icon: React.ElementType
}

const SETTINGS: SettingRow[] = [
  {
    key: 'institution_name',
    label: 'Institution name',
    description: 'The public name of the academy shown across the platform.',
    icon: Building,
  },
  {
    key: 'support_email',
    label: 'Support email',
    description: 'Contact address used for student and staff support.',
    icon: Mail,
  },
  {
    key: 'contact_phone',
    label: 'Contact phone',
    description: 'Phone number for admissions and general enquiries.',
    icon: Phone,
  },
]

export function AdminSettingsPage() {
  const [saving, setSaving] = React.useState(false)
  const [saved, setSaved] = React.useState(false)

  async function handleSave() {
    setSaving(true)
    setSaved(false)
    // Simulate persisting institution-wide settings.
    await new Promise((resolve) => setTimeout(resolve, 800))
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Settings"
        title="Settings"
        description="Institution-wide configuration and preferences."
      />

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-6">
          <Settings className="h-5 w-5 text-warm-600" />
          <h2 className="text-lg font-semibold text-navy-900">Institution settings</h2>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSave() }}>
          <div className="space-y-5">
            {SETTINGS.map((setting) => (
              <div key={setting.key}>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-slate-700">
                    {setting.label}
                  </label>
                  <Badge variant="outline" className="text-xs">
                    Optional
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 mb-3">
                  {setting.description}
                </p>
                <Input
                  id={setting.key}
                  placeholder={`Enter ${setting.label.toLowerCase()}`}
                  className="mb-2"
                />
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-end gap-2">
            <Button type="button" variant="outline">
              Discard
            </Button>
            <Button
              type="submit"
              disabled={saving}
              isLoading={saving}
            >
              Save changes
            </Button>
          </div>
        </form>

        {saved && (
          <div className="mt-4 flex items-center gap-2 rounded-md bg-successLight px-3 py-2 text-success text-sm">
            <ShieldCheck className="h-4 w-4" />
            Settings saved.
          </div>
        )}
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-warm-600">
                Brand
              </p>
              <h3 className="mt-1 text-lg font-semibold text-navy-900">
                Colours & typography
              </h3>
            </div>
            <ShieldCheck className="h-10 w-10 text-slate-200" />
          </div>
          <p className="mt-4 text-sm text-slate-600">
            Navy #101D35 and gold #C6A34A are the IDPPAG brand colours.
          </p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-warm-600">
                Roles
              </p>
              <h3 className="mt-1 text-lg font-semibold text-navy-900">
                Student & staff access
              </h3>
            </div>
            <School className="h-10 w-10 text-slate-200" />
          </div>
          <p className="mt-4 text-sm text-slate-600">
            Role-based portals keep student, staff, and admin areas separated.
          </p>
        </Card>
      </div>
    </PageLayout>
  )
}
