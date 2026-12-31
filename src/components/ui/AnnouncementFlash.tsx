import * as React from 'react'
import { X } from 'lucide-react'
import { getAnnouncements } from '@/lib/data'

interface Announcement {
  id: string
  title: string
  summary: string | null
  body: string | null
  is_published: boolean
  published_at: string | null
}

export function AnnouncementFlash() {
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const { announcements: data } = await getAnnouncements()
        if (!active) return
        const visible = (data ?? []).filter((a) => a.is_published)
        setAnnouncements(visible)
        setLoading(false)
      } catch {
        if (!active) return
        setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  const dismissKey = (id: string) => `dismissed_announcement_${id}`
  const isDismissed = (id: string) => {
    try {
      return localStorage.getItem(dismissKey(id)) === '1'
    } catch {
      return false
    }
  }
  const dismiss = (id: string) => {
    try {
      localStorage.setItem(dismissKey(id), '1')
    } catch {
      // localStorage unavailable — dismissal won't persist across reloads.
    }
  }

  const activeAnnouncements = announcements.filter((a) => !isDismissed(a.id))

  if (loading || activeAnnouncements.length === 0) return null

  const announcement = activeAnnouncements[0]

  return (
    <section
      className="rounded-lg border border-gold-200 bg-gold-50 p-4 sm:p-6 mb-6"
      role="alert"
      aria-live="polite"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex shrink-0 items-center justify-center rounded-lg bg-navy-900 p-1.5 text-xs font-bold text-gold-400">
            !
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-navy-900 truncate">
              {announcement.title}
            </p>
            {announcement.summary && (
              <p className="mt-0.5 text-sm text-slate-700 truncate">
                {announcement.summary}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => dismiss(announcement.id)}
          aria-label="Dismiss announcement"
          className="rounded-md p-1.5 text-slate-600 hover:bg-slate-200 hover:text-navy-900 transition-colors"
        >
          <X className="h-4 w-4 shrink-0" />
          <span className="sr-only">Dismiss</span>
        </button>
      </div>
    </section>
  )
}
