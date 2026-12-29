// Phase 4: Registration, profiles, applications and enrolment foundation
//
// Profile completion page for newly registered students. Creates/updates the
// public.profiles row linked to the auth user when Supabase is configured.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase, isSupabaseReady } from '@/lib/supabase'

export function ProfileCompletionPage() {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!fullName.trim()) {
      setError('Full name is required')
      return
    }
    try {
      setSubmitting(true)
      if (isSupabaseReady && supabase) {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('Not signed in')
        const { error: upsertError } = await (supabase as any)
          .from('profiles')
          .upsert({
            id: user.id,
            full_name: fullName.trim(),
            phone: phone.trim() || null,
            updated_at: new Date().toISOString(),
          })
        if (upsertError) throw upsertError
      }
      navigate('/student', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Profile update failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-12">
      <SEO title="Complete your profile" description="Complete your IDPPAG Academy student profile." />
      <MockIndicator message="Preview mode — profile completion is not connected to a Supabase backend." />

      <section className="py-12">
        <div className="container px-4">
          <div className="max-w-md mx-auto">
            <h1 className="text-2xl font-semibold text-slate-900 mb-6">Complete your profile</h1>
            <p className="text-slate-600 mb-6">
              Tell us a little about yourself so we can support your studies.
            </p>

            {error && (
              <div className="mb-6 rounded-md bg-errorLight border border-error/20 px-3 py-2 text-sm text-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label="Full name"
                placeholder="Adaeze Nwosu"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <Input
                label="Phone number"
                placeholder="+234 800 000 0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Button type="submit" size="lg" disabled={submitting} className="w-full">
                {submitting ? 'Saving…' : 'Save and continue'}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}
