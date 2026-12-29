import { useState, FormEvent } from 'react'
import { SEO } from '@/components/ui/SEO'
import { MockIndicator } from '@/components/ui/MockIndicator'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { Alert } from '@/components/ui/Badge'

export function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const validate = () => {
    const next: { name?: string; email?: string; message?: string } = {}
    if (!formData.name.trim()) next.name = 'Name is required'
    if (!formData.email.trim()) next.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) next.email = 'Enter a valid email address'
    if (!formData.message.trim()) next.message = 'Message is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    // Preview mode: no backend. Simulate submission then show confirmation.
    setTimeout(() => {
      setSubmitting(false)
      setSubmitted(true)
    }, 800)
  }

  return (
    <div className="space-y-12">
      <SEO title="Contact" description="Contact IDPPAG Academy — enquiries about programmes, admissions, and support." />
      <MockIndicator message="Preview mode — Contact form is not connected to a backend; submissions are simulated." />

      <section className="py-12">
        <div className="container px-4">
          {submitted ? (
            <div className="max-w-md">
              <Alert variant="success" title="Thank you" />
              <p className="mt-4 text-slate-600">
                Your enquiry has been received (preview mode). We&rsquo;ll be in touch.
              </p>
              <Button onClick={() => setSubmitted(false)}>Send another message</Button>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-semibold text-slate-900 mb-6">Contact us</h1>
              <p className="text-slate-600 mb-6">
                Have a question about our programmes or admissions? Send us a message.
              </p>
              <form onSubmit={handleSubmit} className="max-w-md space-y-4" noValidate>
                <Input
                  label="Full name"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  error={errors.name}
                  required
                />
                <Input
                  label="Email address"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  error={errors.email}
                  required
                />
                <Textarea
                  label="Message"
                  placeholder="How can we help?"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  error={errors.message}
                  required
                />
                <Button type="submit" size="lg" disabled={submitting} className="w-full">
                  {submitting ? 'Sending…' : 'Send message'}
                </Button>
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
