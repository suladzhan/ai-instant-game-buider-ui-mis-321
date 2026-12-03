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

  return <div className="motion-scene" ref={container}>
    <img src={`${base}art/${name}.png`} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className="scene" />
    {enabled && visible && <video key={source} aria-hidden="true" tabIndex={-1}
      src={`${base}media/${source}.mp4`}
      poster={`${base}art/${name}.png`} muted loop playsInline autoPlay preload="none" />}
  </div>
}

export function MusicToggle() {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [unavailable, setUnavailable] = useState(false)

  async function toggle() {
    const track = audio.current
    if (!track) return
    if (!track.paused) {
      track.pause()
      return
    }
    track.volume = .31
    setUnavailable(false)
    try {
      await track.play()
    } catch {
      setUnavailable(true)
    }
  }

  return <div className="music-control">
    <audio ref={audio} src={`${base}media/moonlit-workbench.mp3?v=3`} preload="none" loop
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onError={() => { setPlaying(false); setUnavailable(true) }} />
    <button type="button" className="music-toggle" onClick={toggle} aria-pressed={playing} title="Moonlit Workbench">
      <span aria-hidden="true">♪</span> Music
    </button>
    {unavailable && <span className="sr-only" role="status">Music is unavailable.</span>}
  </div>
}
