// YouTube video ID extraction and URL validation.
// Supports: youtube.com/watch?v=, youtube.com/embed/, youtu.be/, youtube.com/shorts/
// Does NOT require any API key — only the public video ID is stored in the DB.
export interface YouTubeVideo {
  videoId: string
  url: string
  embedUrl: string
  thumbnailUrl: string
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/

export function isValidYouTubeVideoId(id: string): boolean {
  return YOUTUBE_ID_REGEX.test(id)
}

// Extract a YouTube video ID from a supported URL. Returns null if the URL
// is not a recognizable YouTube link or contains no extractable 11-char ID.
export function extractYouTubeVideoId(url: string): string | null {
  const trimmed = url.trim()
  if (!trimmed) return null

  // Already a bare video ID?
  if (isValidYouTubeVideoId(trimmed)) return trimmed

  try {
    const urlObj = new URL(trimmed)

    // youtu.be/<id>
    if (urlObj.hostname.includes('youtu.be')) {
      const id = urlObj.pathname.replace(/^\//, '')
      return isValidYouTubeVideoId(id) ? id : null
    }

    // youtube.com/watch?v=<id>  |  youtube.com/embed/<id>  |  youtube.com/shorts/<id>
    if (urlObj.hostname.includes('youtube.com') || urlObj.hostname.includes('youtube-nocookie.com')) {
      const v = urlObj.searchParams.get('v')
      if (v && isValidYouTubeVideoId(v)) return v

      const pathId = urlObj.pathname.match(/(?:embed|shorts)\/([a-zA-Z0-9_-]{11})/)
      if (pathId) return pathId[1]
    }

    return null
  } catch {
    return null
  }
}

export function buildYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1&rel=0`
}

export function buildYouTubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`
}

export function buildYouTubeThumbnailUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
}

export function parseYouTubeContent(content: unknown): YouTubeVideo | null {
  if (!content || typeof content !== 'object') return null
  const obj = content as Record<string, unknown>
  const url = typeof obj.url === 'string' ? obj.url : undefined
  const videoId =
    typeof obj.video_id === 'string' ? obj.video_id : url ? extractYouTubeVideoId(url) : undefined
  if (!videoId || !isValidYouTubeVideoId(videoId)) return null
  return {
    videoId,
    url: buildYouTubeWatchUrl(videoId),
    embedUrl: buildYouTubeEmbedUrl(videoId),
    thumbnailUrl: buildYouTubeThumbnailUrl(videoId),
  }
}
