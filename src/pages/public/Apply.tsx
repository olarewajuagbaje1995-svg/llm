// Phase 4: Registration, profiles, applications and enrolment foundation
//
// Programme application page. Signed-in students submit an application to a
// programme/cohort. Applications are reviewed by staff before conversion to
// enrolment — separate from active paid enrolment.

import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { supabase, isSupabaseReady } from '@/lib/supabase'
import { useAuth } from '@/components/auth/AuthProvider'

export function ApplyPage() {
  const { programmeId } = useParams<{ programmeId: string }>()
  const [cohortId, setCohortId] = useState('')
  const [personalStatement, setPersonalStatement] = useState('')
  const [cvUrl, setCvUrl] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!user) {
      setError('You must be signed in to apply.')
      return
    }
    if (!programmeId) {
      setError('No programme selected.')
      return
    }
    try {
      setSubmitting(true)
      if (isSupabaseReady && supabase) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', user.id)
          .single()
        const profileRow = profile as { id: string } | null
        if (!profileRow) throw new Error('Profile not found. Complete your profile first.')

        const { error: insertError } = await (supabase as any)
          .from('applications')
          .insert({
            profile_id: profileRow.id,
            programme_id: programmeId,
            cohort_id: cohortId || null,
            personal_statement: personalStatement.trim() || null,
            cv_url: cvUrl.trim() || null,
          })
        if (insertError) throw insertError
      }
      navigate('/student/applications', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Application submission failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-12">
      <SEO title="Apply to programme" description="Submit an application to an IDPPAG Academy programme." />
      <MockIndicator message="Preview mode — applications are not connected to a Supabase backend." />

      <section className="py-12">
        <div className="container px-4">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-semibold text-slate-900 mb-6">Apply to programme</h1>
            <p className="text-slate-600 mb-6">
              Submit your application. A member of our admissions team will review
              it and get back to you. Accepted applications are converted to
              enrolment after payment confirmation.
            </p>

            {error && (
              <div className="mb-6 rounded-md bg-errorLight border border-error/20 px-3 py-2 text-sm text-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <Input
                label="Cohort"
                placeholder="Select a cohort"
                value={cohortId}
                onChange={(e) => setCohortId(e.target.value)}
              />
              <Textarea
                label="Personal statement"
                placeholder="Why do you want to join this programme? (optional)"
                value={personalStatement}
                onChange={(e) => setPersonalStatement(e.target.value)}
                helperText="Tell us about your background and goals."
              />
              <Input
                label="CV / résumé URL"
                placeholder="https://example.com/cv.pdf"
                value={cvUrl}
                onChange={(e) => setCvUrl(e.target.value)}
                helperText="Link to your CV (optional)."
              />
              <Button type="submit" size="lg" disabled={submitting} className="w-full">
                {submitting ? 'Submitting…' : 'Submit application'}
              </Button>
            </form>

            <p className="mt-6 text-sm text-slate-600">
              Applications are reviewed separately from enrolment. You&rsquo;ll be
              notified when your application is accepted, rejected, or needs
              further information.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
