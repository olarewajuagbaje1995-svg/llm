import * as React from 'react'

// YouTube IFrame Player API wrapper for embedded lesson playback.
// Uses youtube-nocookie.com to avoid setting tracking cookies.
// Exposes player state events so the consuming page can track watch progress.
export type YouTubePlayerState =
  | 'unstarted'
  | 'ended'
  | 'playing'
  | 'paused'
  | 'buffering'
  | 'cued'
  | 'unknown'

export interface YouTubePlayerProps {
  videoId: string
  width?: number
  height?: number
  onReady?: (player: any) => void
  onStateChange?: (state: YouTubePlayerState) => void
  onError?: (error: number) => void
  onPlaybackRateChange?: (rate: number) => void
  onCurrentTime?: (seconds: number) => void
}

const API_SRC = 'https://www.youtube.com/iframe_api'

let apiReady = false
let apiReadyCallbacks: Array<() => void> = []

function loadYouTubeIframeApi() {
  if (typeof window === 'undefined') return
  if (window.YT && apiReady) return

  const existing = document.querySelector('script[src*="youtube.com/iframe_api"]')
  if (existing) {
    // Wait for the global onYouTubeIframeAPIReady to fire
    return
  }

  const tag = document.createElement('script')
  tag.src = API_SRC
  tag.async = true
  document.head.appendChild(tag)
}

export function onYouTubeApiReady(callback: () => void): void {
  if (apiReady || (typeof window !== 'undefined' && window.YT?.Player)) {
    apiReady = true
    callback()
    return
  }
  apiReadyCallbacks.push(callback)
  loadYouTubeIframeApi()
}

export function initYouTubeIframeApi(): void {
  if (typeof window === 'undefined') return
  if (window.YT && apiReady) return

  window.onYouTubeIframeAPIReady = () => {
    apiReady = true
    const cbs = apiReadyCallbacks.splice(0, apiReadyCallbacks.length)
    for (const cb of cbs) cb()
  }

  loadYouTubeIframeApi()
}

export function useYouTubePlayer({
  videoId,
  width = 640,
  height = 360,
  onReady,
  onStateChange,
  onError,
  onPlaybackRateChange,
  onCurrentTime,
}: YouTubePlayerProps) {
  const playerRef = React.useRef<any>(null)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [isReady, setIsReady] = React.useState(false)
  const [playerState, setPlayerState] = React.useState<YouTubePlayerState>('unstarted')
  const [currentTime, setCurrentTime] = React.useState(0)

  const stateCbRef = React.useRef(onStateChange)
  const timeCbRef = React.useRef(onCurrentTime)
  stateCbRef.current = onStateChange
  timeCbRef.current = onCurrentTime

  React.useEffect(() => {
    if (!videoId) return
    initYouTubeIframeApi()

    onYouTubeApiReady(() => {
      if (!containerRef.current) return
      if (playerRef.current) {
        // Reuse existing player, load new video
        playerRef.current.loadVideoById(videoId)
        return
      }
      playerRef.current = new window.YT.Player(containerRef.current!, {
        width,
        height,
        videoId,
        events: {
          onReady: (event: any) => {
            setIsReady(true)
            onReady?.(event.target)
          },
          onStateChange: (event: any) => {
            const stateMap: Record<number, YouTubePlayerState> = {
              '-1': 'unstarted',
              0: 'ended',
              1: 'playing',
              2: 'paused',
              3: 'buffering',
              5: 'cued',
            }
            const state = stateMap[event.data] ?? 'unknown'
            setPlayerState(state)
            stateCbRef.current?.(state)
          },
          onError: (event: any) => {
            onError?.(event.data)
          },
          onPlaybackRateChange: (event: any) => {
            onPlaybackRateChange?.(event.data)
          },
        },
      })
    })
  }, [videoId, width, height])

  const pollCurrentTime = React.useRef<number | null>(null)
  React.useEffect(() => {
    if (!playerRef.current) return
    pollCurrentTime.current = window.setInterval(() => {
      try {
        const t = playerRef.current.getCurrentTime()
        setCurrentTime(t)
        timeCbRef.current?.(t)
      } catch {
        // Player not ready yet
      }
    }, 1000)
    return () => {
      if (pollCurrentTime.current) window.clearInterval(pollCurrentTime.current)
    }
  }, [])

  const play = React.useCallback(() => {
    playerRef.current?.playVideo()
  }, [])
  const pause = React.useCallback(() => {
    playerRef.current?.pauseVideo()
  }, [])
  const seekTo = React.useCallback((seconds: number) => {
    playerRef.current?.seekTo(seconds, true)
  }, [])
  const getDuration = React.useCallback(() => {
    try {
      return playerRef.current?.getDuration() ?? 0
    } catch {
      return 0
    }
  }, [])

  return {
    containerRef,
    isReady,
    playerState,
    currentTime,
    play,
    pause,
    seekTo,
    getDuration,
  }
}
