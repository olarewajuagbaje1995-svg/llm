import { useEffect } from 'react'

export interface SEOProps {
  title: string
  description?: string
}

export function SEO({ title, description }: SEOProps) {
  useEffect(() => {
    document.title = `${title} — IDPPAG Academy`
    if (description) {
      let meta: HTMLMetaElement | null = document.querySelector('meta[name="description"]')
      if (!meta) {
        meta = document.createElement('meta')
        meta.name = 'description'
        document.head.appendChild(meta)
      }
      meta.content = description
    }
  }, [title, description])

  return null
}
