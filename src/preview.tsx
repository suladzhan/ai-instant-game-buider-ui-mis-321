import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
const subscribe = (callback: () => void) => {
  reduce.addEventListener('change', callback)
  return () => reduce.removeEventListener('change', callback)
}
const snapshot = () => reduce.matches
const MotionContext = createContext({ enabled: false, toggle: () => {} })

export function MotionProvider({ children }: { children: ReactNode }) {
  const reduced = useSyncExternalStore(subscribe, snapshot)
  const [override, setOverride] = useState<boolean | null>(null)
  const enabled = override ?? !reduced
  return <MotionContext.Provider value={{ enabled, toggle: () => setOverride(!enabled) }}>{children}</MotionContext.Provider>
}

export const useMotion = () => useContext(MotionContext)
const base = import.meta.env.BASE_URL

export function MotionToggle() {
  const { enabled, toggle } = useMotion()
  return <button type="button" className="preview-toggle" onClick={toggle}>
    <span aria-hidden="true" className={enabled ? 'pause-icon' : 'play-icon'} />
    {enabled ? 'Pause previews' : 'Play previews'}
  </button>
}

export function MotionScene({ name, alt, eager = false }: { name: string; alt: string; eager?: boolean }) {
  const { enabled } = useMotion()
  const [visible, setVisible] = useState(false)
  const container = useRef<HTMLDivElement>(null)
  const source = name === 'mosslight-ruins' ? 'portal' : name

  useEffect(() => {
    if (!container.current) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .18 })
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [])

  const revision = ['portal', 'cloudroot-peak', 'dune-dash', 'emberline-run', 'pulse-range'].includes(source) ? '?v=2' : ''
  const poster = `${base}art/${name}.png${revision}`
  return <div className="motion-scene" ref={container}>
    <img src={poster} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className="scene" />
    {enabled && visible && <video key={source} aria-hidden="true" tabIndex={-1}
      src={`${base}media/${source}.mp4${revision}`}
      poster={poster} muted loop playsInline autoPlay preload="none" />}
  </div>
}

const musicPreference = 'gamebrew-music'

export function MusicToggle() {
  const audio = useRef<HTMLAudioElement>(null)
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(musicPreference) !== 'off'
    } catch {
      return true
    }
  })
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    const track = audio.current
    if (!track) return
    if (!enabled) {
      track.pause()
      return
    }

    let active = true
    track.volume = .31
    function unsubscribe() {
      document.removeEventListener('click', retry, true)
      document.removeEventListener('keydown', retry, true)
    }
    function retry(event: Event) {
      if (event.target instanceof Element && event.target.closest('.music-toggle')) return
      play()
    }
    function play() {
      track!.play().then(() => {
        if (active) unsubscribe()
      }).catch((error: DOMException) => {
        if (!active || error.name === 'NotAllowedError' || error.name === 'AbortError') return
        unsubscribe()
        setUnavailable(true)
      })
    }
    document.addEventListener('click', retry, true)
    document.addEventListener('keydown', retry, true)
    play()
    return () => {
      active = false
      unsubscribe()
    }
  }, [enabled])

  function toggle() {
    const next = !enabled
    setUnavailable(false)
    setEnabled(next)
    try {
      localStorage.setItem(musicPreference, next ? 'on' : 'off')
    } catch { /* The choice still applies for this visit. */ }
  }

  return <div className="music-control">
    <audio ref={audio} src={`${base}media/evening-improvisation.mp3`} preload="none" loop
      onError={() => setUnavailable(true)} />
    <button type="button" className="music-toggle" onClick={toggle} aria-pressed={enabled}
      title="Evening Improvisation (with Ethera) · Spheriá">
      <span aria-hidden="true">♪</span> Music
    </button>
    {unavailable && <span className="sr-only" role="status">Music is unavailable.</span>}
  </div>
}
