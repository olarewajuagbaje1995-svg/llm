import * as React from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  RotateCcw,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { useAuth } from '@/components/auth/AuthProvider'
import { supabase } from '@/lib/supabase'
import { resetPassword } from '@/lib/auth'
import { PageHeader, PageLayout } from '@/components/layouts'

interface ProfileFormState {
  fullName: string
  email: string
  phone: string
  organisation: string
  location: string
  bio: string
  roleLabel: string
}

interface PasswordFormState {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export function StudentProfilePage() {
  const { user } = useAuth()
  const profileId = user?.id ?? null

  const [form, setForm] = React.useState<ProfileFormState>({
    fullName: '',
    email: user?.email ?? '',
    phone: '',
    organisation: '',
    location: '',
    bio: '',
    roleLabel: 'Student',
  })
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)

  const [passwordForm, setPasswordForm] = React.useState<PasswordFormState>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [verifying, setVerifying] = React.useState(false)
  const [updating, setUpdating] = React.useState(false)
  const [passwordError, setPasswordError] = React.useState<string | null>(null)
  const [passwordNotice, setPasswordNotice] = React.useState<string | null>(null)
  const [resetEmail, setResetEmail] = React.useState(user?.email ?? '')
  const [resetSending, setResetSending] = React.useState(false)
  const [resetSent, setResetSent] = React.useState(false)
  const [resetError, setResetError] = React.useState<string | null>(null)

  const loadProfile = React.useCallback(async () => {
    setLoading(true)
    setError(null)

    const fallbackEmail = user?.email ?? ''
    const fallbackName =
      typeof user?.user_metadata?.full_name === 'string'
        ? user.user_metadata.full_name
        : ''

    if (!supabase || !profileId) {
      setForm({
        fullName: fallbackName,
        email: fallbackEmail,
        phone: '',
        organisation: '',
        location: '',
        bio: '',
        roleLabel: 'Student',
      })
      setLoading(false)
      return
    }

    const { data, error: queryError } = await supabase
      .from('profiles')
      .select('full_name, email, phone, organisation, location, bio, role')
      .eq('id', profileId)
      .maybeSingle()

    if (queryError) {
      setForm({
        fullName: fallbackName,
        email: fallbackEmail,
        phone: '',
        organisation: '',
        location: '',
        bio: '',
        roleLabel: 'Student',
      })
      setError(
        queryError.code === 'PGRST205'
          ? 'Profile records are not available in this environment yet.'
          : queryError.message || 'Unable to load profile details right now.',
      )
      setLoading(false)
      return
    }

    const row = (data ?? {}) as Record<string, unknown>
    const rawRole = String(row.role ?? 'student').toLowerCase()
    const roleLabel =
      rawRole === 'admin'
        ? 'Administrator'
        : rawRole === 'instructor'
          ? 'Faculty'
          : 'Student'

    setForm({
      fullName: row.full_name ? String(row.full_name) : fallbackName,
      email: row.email ? String(row.email) : fallbackEmail,
      phone: row.phone ? String(row.phone) : '',
      organisation: row.organisation ? String(row.organisation) : '',
      location: row.location ? String(row.location) : '',
      bio: row.bio ? String(row.bio) : '',
      roleLabel,
    })
    setLoading(false)
  }, [profileId, user?.email, user?.user_metadata?.full_name])

  React.useEffect(() => {
    void loadProfile()
  }, [loadProfile])

  function updateField<K extends keyof ProfileFormState>(key: K, value: ProfileFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)

    const trimmedName = form.fullName.trim()
    if (!trimmedName) {
      setError('Full name is required.')
      return
    }

    if (!supabase || !profileId) {
      setError('Sign in with a verified student account to save profile changes.')
      return
    }

    const sb = supabase
    setSaving(true)
    const { error: updateError } = await sb
      .from('profiles')
      .update({
        full_name: trimmedName,
        phone: form.phone.trim() || null,
        organisation: form.organisation.trim() || null,
        location: form.location.trim() || null,
        bio: form.bio.trim() || null,
      } as never)
      .eq('id', profileId)

    setSaving(false)

    if (updateError) {
      setError(updateError.message || 'Unable to save profile changes.')
      return
    }

    setNotice('Profile details updated.')
  }

  // ---- Password validation -------------------------------------------------

  function validatePassword(newPassword: string): string | null {
    if (newPassword.length < 8) {
      return 'Password must be at least 8 characters long.'
    }
    if (!/[A-Z]/.test(newPassword)) {
      return 'Password must contain at least one uppercase letter.'
    }
    if (!/[a-z]/.test(newPassword)) {
      return 'Password must contain at least one lowercase letter.'
    }
    if (!/[0-9]/.test(newPassword)) {
      return 'Password must contain at least one number.'
    }
    if (!/[^A-Za-z0-9]/.test(newPassword)) {
      return 'Password must contain at least one special character.'
    }
    return null
  }

  function passwordBarColor(newPassword: string): string {
    const { score } = passwordStrength(newPassword)
    return score <= 1
      ? 'bg-red-500'
      : score <= 2
      ? 'bg-amber-400'
      : score <= 3
      ? 'bg-amber-500'
      : score <= 4
      ? 'bg-gold-500'
      : 'bg-success'
  }

  function passwordStrength(newPassword: string): { score: number; label: string } {
    let score = 0
    if (newPassword.length >= 8) score += 1
    if (/[A-Z]/.test(newPassword)) score += 1
    if (/[a-z]/.test(newPassword)) score += 1
    if (/[0-9]/.test(newPassword)) score += 1
    if (/[^A-Za-z0-9]/.test(newPassword)) score += 1

    const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']
    return { score, label: labels[Math.min(score, 4)] ?? 'Too weak' }
  }

  // ---- Change password -----------------------------------------------------

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    setPasswordError(null)
    setPasswordNotice(null)

    const { currentPassword, newPassword, confirmPassword } = passwordForm

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('All password fields are required.')
      return
    }

    if (newPassword === currentPassword) {
      setPasswordError('New password must be different from your current password.')
      return
    }

    const strengthError = validatePassword(newPassword)
    if (strengthError) {
      setPasswordError(strengthError)
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    if (!user) {
      setPasswordError('You must be signed in to change your password.')
      return
    }

    if (!supabase) {
      setPasswordError('Supabase is not configured. Password change is unavailable in preview mode.')
      return
    }

    try {
      setVerifying(true)

      // 1. Verify the current password by re-authenticating with Supabase Auth.
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email ?? '',
        password: currentPassword,
      })
      if (verifyError) {
        setPasswordError('Current password is incorrect. Please try again.')
        return
      }

      // 2. Only after successful verification, update the password.
      setVerifying(false)
      setUpdating(true)
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword })
      if (updateError) {
        setPasswordError('Unable to update your password. Please try again.')
        return
      }

      setUpdating(false)
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPasswordNotice('Your password has been changed successfully.')
    } catch (err) {
      setVerifying(false)
      setUpdating(false)
      setPasswordError(
        err instanceof Error ? err.message : 'Unable to change your password. Please try again.',
      )
    }
  }

  // ---- Reset password email ------------------------------------------------

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault()
    setResetError(null)

    const trimmed = resetEmail.trim()
    if (!trimmed) {
      setResetError('Please enter your email address.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setResetError('Enter a valid email address.')
      return
    }

    try {
      setResetSending(true)
      await resetPassword(trimmed)
      setResetSent(true)
      setResetError(null)
    } catch (err) {
      setResetError(
        err instanceof Error ? err.message : 'Password reset request failed. Please try again.',
      )
    } finally {
      setResetSending(false)
    }
  }

  function clearPasswordInputs() {
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setPasswordError(null)
    setPasswordNotice(null)
  }

  React.useEffect(() => {
    return () => {
      clearPasswordInputs()
    }
  }, [])

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Account &amp; Identity"
        title="My Profile"
        description="Manage your student account details, contact information, and institutional bio."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-9 items-center gap-2 rounded-md border border-navy-900/10 bg-white px-3 text-xs text-navy-900 whitespace-nowrap shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden="true" />
              <span className="font-semibold">{form.roleLabel}</span>
            </span>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Notice */}
        {notice && (
          <div className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white p-5 sm:p-6 mt-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
              <div>
                <h2 className="text-sm font-semibold text-navy-900">Profile saved</h2>
                <p className="mt-0.5 text-sm text-slate-500">{notice}</p>
              </div>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="ml-auto text-xs font-medium text-slate-500 hover:text-navy-900"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white p-5 sm:p-6 mt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">Action required</h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button type="button" onClick={() => void loadProfile()} variant="outline">
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                Retry
              </Button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid gap-6 lg:grid-cols-3 mt-6">
            <div className="h-72 animate-pulse rounded-lg border border-slate-200 bg-white p-6 lg:col-span-2" />
            <div className="h-72 animate-pulse rounded-lg border border-slate-200 bg-white p-6" />
          </div>
        )}

        {/* Profile Form */}
        {!loading && (
          <div className="grid gap-6 lg:grid-cols-3 mt-6">
            {/* Editable Profile Form */}
            <section className="rounded-xl border border-slate-200 bg-white px-6 py-6 sm:px-8 lg:col-span-2">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-3">
                <User className="h-4 w-4 text-warm-600" />
                <h2 className="text-base font-semibold text-navy-900">Personal information</h2>
              </div>

              <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-navy-900">
                    Full name
                    <Input
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 h-10 w-full rounded-md bg-white text-sm text-navy-900 placeholder:text-slate-400 outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15"
                    />
                  </label>

                  <label className="block text-xs font-medium text-navy-900">
                    Telephone
                    <Input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="+234 ..."
                      className="mt-1.5 h-10 w-full rounded-md bg-white text-sm text-navy-900 placeholder:text-slate-400 outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-navy-900">
                    Organisation / Ministry
                    <Input
                      value={form.organisation}
                      onChange={(e) => updateField('organisation', e.target.value)}
                      placeholder="Institution or employer"
                      className="mt-1.5 h-10 w-full rounded-md bg-white text-sm text-navy-900 placeholder:text-slate-400 outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15"
                    />
                  </label>

                  <label className="block text-xs font-medium text-navy-900">
                    Location
                    <Input
                      value={form.location}
                      onChange={(e) => updateField('location', e.target.value)}
                      placeholder="City, State"
                      className="mt-1.5 h-10 w-full rounded-md bg-white text-sm text-navy-900 placeholder:text-slate-400 outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15"
                    />
                  </label>
                </div>

                <label className="block text-xs font-medium text-navy-900">
                  Bio
                  <textarea
                    rows={4}
                    value={form.bio}
                    onChange={(e) => updateField('bio', e.target.value)}
                    placeholder="Brief background, policy focus, or cohort notes..."
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 outline-none transition-colors focus:border-gold-500 focus:ring-2 focus:ring-gold-500/15"
                  />
                </label>

                <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                  <Button
                    type="button"
                    onClick={() => void loadProfile()}
                    disabled={saving}
                    variant="outline"
                  >
                    Reset
                  </Button>
                  <Button type="submit" disabled={saving} className="bg-navy-900 text-white hover:bg-navy-800">
                    <Save className="h-3.5 w-3.5 text-gold-500 mr-1" />
                    {saving ? 'Saving…' : 'Save profile'}
                  </Button>
                </div>
              </form>
            </section>

            {/* Registry Identity Sidebar */}
            <aside className="space-y-4">
              <section className="rounded-xl border border-slate-200 border-t-2 border-t-gold-500 bg-white p-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-warm-600">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Registry Record</span>
                </div>

                <h2 className="mt-3 text-lg font-semibold text-navy-900">
                  {form.fullName || 'Student Member'}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <Mail className="h-3.5 w-3.5 text-warm-600" />
                  <span className="truncate">{form.email || 'No email on file'}</span>
                </p>

                <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Role</dt>
                    <dd className="font-semibold text-navy-900">{form.roleLabel}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-500">Profile ID</dt>
                    <dd className="font-mono text-navy-900">
                      {profileId ? `${profileId.slice(0, 8)}…` : 'Preview'}
                    </dd>
                  </div>
                </dl>
              </section>
            </aside>
          </div>
        )}

        {/* Account Security */}
        {!loading && (
          <section className="mt-6 lg:mt-8">
            <section className="rounded-xl border border-slate-200 bg-white px-6 py-6 sm:px-8 lg:col-span-3">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-3">
                <ShieldCheck className="h-4 w-4 text-warm-600" />
                <h2 className="text-base font-semibold text-navy-900">Account Security</h2>
              </div>
              <p className="mb-6 text-sm text-slate-500">
                Manage your password and keep your student account secure.
              </p>

              {/* Change Password */}
              <form onSubmit={handleChangePassword} className="space-y-5">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-navy-900">Change password</h3>
                  {passwordNotice && (
                    <span className="text-xs font-medium text-success">{passwordNotice}</span>
                  )}
                </div>

                {passwordError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{passwordError}</span>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="col-span-3 sm:col-span-1">
                    <Input
                      label="Current password"
                      type="password"
                      passwordToggle
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                      }
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <div className="col-span-3 sm:col-span-1">
                    <Input
                      label="New password"
                      type="password"
                      passwordToggle
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                      }
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <div className="col-span-3 sm:col-span-1">
                    <Input
                      label="Confirm new password"
                      type="password"
                      passwordToggle
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                      }
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <div className="col-span-3">
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex h-1 w-32 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full ${passwordBarColor(passwordForm.newPassword)}`}
                        style={{
                          width: `${Math.min(
                            (passwordStrength(passwordForm.newPassword).score / 5) * 100,
                            100,
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-600">
                      {passwordStrength(passwordForm.newPassword).label}
                    </span>
                  </div>
                  <ul className="mt-2 text-xs text-slate-500 space-y-1 list-disc list-inside">
                    <li>Minimum 8 characters</li>
                    <li>At least one uppercase letter</li>
                    <li>At least one lowercase letter</li>
                    <li>At least one number</li>
                    <li>At least one special character</li>
                  </ul>
                </div>

                <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                  <Button
                    type="button"
                    onClick={clearPasswordInputs}
                    disabled={verifying || updating}
                    variant="outline"
                  >
                    Clear
                  </Button>
                  <Button type="submit" disabled={verifying || updating} className="bg-navy-900 text-white hover:bg-navy-800">
                    {verifying ? 'Verifying…' : updating ? 'Updating…' : 'Change password'}
                  </Button>
                </div>
              </form>

              {/* Reset password email */}
              <section
                className="mt-8 pt-6 border-t border-slate-100"
                aria-labelledby="reset-password-heading"
              >
                <h3 id="reset-password-heading" className="text-sm font-semibold text-navy-900">
                  Forgot your password?
                </h3>
                <p className="mt-1 mb-4 text-sm text-slate-500">
                  We&rsquo;ll send a secure reset link to your email address.
                </p>

                {resetSent && (
                  <div className="mb-4 rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white p-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                      <div>
                        <h4 className="text-sm font-semibold text-navy-900">Reset email sent</h4>
                        <p className="mt-0.5 text-sm text-slate-500">
                          If an account exists for{' '}
                          <span className="font-semibold text-navy-900">{resetEmail.trim()}</span>,
                          you&rsquo;ll receive a password reset link shortly.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {!resetSent && (
                  <form onSubmit={handleResetPassword} className="space-y-3">
                    {resetError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{resetError}</span>
                      </div>
                    )}
                    <div className="grid gap-3 sm:grid-cols-2 items-end">
                      <Input
                        label="Email address"
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                      />
                      <Button
                        type="submit"
                        disabled={resetSending}
                        className="bg-navy-900 text-white hover:bg-navy-800"
                      >
                        {resetSending ? 'Sending…' : 'Send reset link'}
                      </Button>
                    </div>
                    <p className="text-xs text-slate-500">
                      Check your spam or junk folder if the email does not arrive within a few minutes.
                    </p>
                  </form>
                )}
              </section>
            </section>
          </section>
        )}

        <MockIndicator message="Preview mode — profile data is mock." />
      </section>
    </PageLayout>
  )
}
