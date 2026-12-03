import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { createWorld, type ArcadeFrame, type WorldId } from './world.ts'
import { advancePlatform, advanceRunner, createPlatformRun, createRunner, cloudCoins, duneRows, emberRows } from './gameplay.ts'
import { createCanvasRunner } from './runner2d.ts'
import { Scene } from './ui.tsx'
import { useMotion } from './preview.tsx'

export type ArcadeId = WorldId | 'emberline-run'
type Control = 'left' | 'right' | 'up' | 'down' | 'action'
type Renderer = Pick<ReturnType<typeof createWorld>, 'resize' | 'draw' | 'dispose' | 'hit'>

const keyMap: Record<string, Control | undefined> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'action',
}
const initial = () => ({
  platform: createPlatformRun(), runner: createRunner(), pulse: new Set<number>(),
  angle: 0, aimX: 0, aimY: 0, jump: false, time: 0, feedback: '',
})
const texts = {
  'cloudroot-peak': 'Move with WASD or the arrow keys. Jump with Space. Bring five coins to the summit gate.',
  'dune-dash': 'Change lanes with Left and Right. Jump with Space. Reach the end of the canyon.',
  'emberline-run': 'Jump with Space or tap the game. Time your jumps to clear the barricades and catch the coins.',
  'pulse-range': 'Click or tap a drone to fire. With a keyboard, use the arrow keys to aim and Space to fire.',
  'lantern-below': 'Turn the camera using the arrows or the controls below.',
}

export default function LiveWorld({ id }: { id: ArcadeId }) {
  const host = useRef<HTMLDivElement>(null)
  const reticle = useRef<HTMLSpanElement>(null)
  const state = useRef(initial())
  const renderer = useRef<Renderer | null>(null)
  const pressed = useRef(new Set<Control>())
  const visible = useRef(false)
  const [unavailable, setUnavailable] = useState(false)
  const [paused, setPaused] = useState(false)
  const [feedback, setFeedback] = useState('')
  const lastFeedback = useRef('')
  const { enabled } = useMotion()
  const platform = id === 'cloudroot-peak'
  const dune = id === 'dune-dash'
  const ember = id === 'emberline-run'
  const pulse = id === 'pulse-range'
  const lantern = id === 'lantern-below'
  const runner = dune || ember
  const count = ember ? emberRows.length : duneRows.length

  useEffect(() => {
    const element = host.current
    if (!element) return
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    let model: Renderer
    try {
      model = id === 'emberline-run' ? createCanvasRunner(canvas) : createWorld(canvas, id)
    } catch {
      setUnavailable(true)
      return
    }
    renderer.current = model
    element.prepend(canvas)
    element.focus({ preventScroll: true })
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const ratio = Math.min(devicePixelRatio, 1.5)
      if (!width || !height) return
      model.resize(Math.round(width * ratio), Math.round(height * ratio))
      paint()
    })
    resize.observe(element)
    const intersection = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting }, { threshold: .15 })
    intersection.observe(element)
    const clear = () => pressed.current.clear()
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('blur', clear)
      resize.disconnect()
      intersection.disconnect()
      visible.current = false
      renderer.current = null
      canvas.remove()
      model.dispose()
    }
  }, [id])

  function paint() {
    const progress = state.current
    const frame: ArcadeFrame = {}
    if (pulse) frame.pulse = progress.pulse
    if (platform) frame.platform = progress.platform
    if (runner) frame.runner = progress.runner
    renderer.current?.draw(progress.time, progress.angle, 0, frame)
    if (reticle.current) {
      reticle.current.style.left = `${(1 + progress.aimX) * 50}%`
      reticle.current.style.top = `${(1 - progress.aimY) * 50}%`
    }
  }

  function describe() {
    const game = state.current
    if (platform) {
      const coins = `Coins ${game.platform.collected.size} / ${cloudCoins.length}`
      return game.platform.finished ? `${coins} · Summit reached` : [coins, game.platform.hint].filter(Boolean).join(' · ')
    }
    if (runner) {
      const coins = `Coins ${game.runner.collected.size} / ${count}`
      if (game.runner.crashed) return `${coins} · Hit a barrier. Restart to try again.`
      if (game.runner.finished) return `${coins} · Finish reached`
      return coins
    }
    if (pulse) {
      const tagged = `Drones tagged ${game.pulse.size} / 5`
      return game.pulse.size === 5 ? `${tagged} · Range cleared` : [tagged, game.feedback].filter(Boolean).join(' · ')
    }
    return ''
  }

  useEffect(() => {
    if (paused || (lantern && !enabled)) return
    let handle = 0
    let previous = 0
    let accumulator = 0
    const step = 1 / 120
    const tick = (now: number) => {
      if (visible.current && !document.hidden) {
        const game = state.current
        const dt = previous ? Math.min((now - previous) / 1000, .058) : 0
        const input = pressed.current
        const x = Number(input.has('right')) - Number(input.has('left'))
        const z = Number(input.has('down')) - Number(input.has('up'))
        game.time += dt
        if (pulse) {
          game.aimX = Math.max(-.94, Math.min(.94, game.aimX + x * dt * 1.35))
          game.aimY = Math.max(-.90, Math.min(.90, game.aimY - z * dt * 1.35))
        }
        accumulator += dt
        while (accumulator >= step) {
          if (platform) advancePlatform(game.platform, step, {x, z, jump: game.jump})
          if (runner) advanceRunner(game.runner, step, game.jump, ember)
          game.jump = false
          accumulator -= step
        }
        paint()
        publishFeedback()
        previous = now
      } else {
        previous = 0
        accumulator = 0
      }
      handle = requestAnimationFrame(tick)
    }
    handle = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(handle)
  }, [paused, enabled, id])

  function publishFeedback() {
    const next = describe()
    if (lastFeedback.current !== next) {
      lastFeedback.current = next
      setFeedback(next)
    }
  }

  function fire() {
    const game = state.current
    if (paused || game.pulse.size === 5) return
    const hit = renderer.current?.hit(game.aimX, game.aimY) ?? -1
    if (hit >= 0) game.pulse.add(hit)
    game.feedback = hit >= 0 ? 'Tagged' : 'Miss'
    paint()
    publishFeedback()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reticle.current?.animate([{ opacity: .26, scale: '1.6' }, { opacity: 1, scale: '1' }], { duration: 190, easing: 'ease-out' })
    }
  }

  function control(key: Control) {
    if (paused) return
    const game = state.current
    if (pulse && key === 'action') fire()
    if ((platform || runner) && key === 'action') game.jump = true
    if (dune && (key === 'left' || key === 'right')) {
      game.runner.lane = Math.max(-1, Math.min(1, game.runner.lane + (key === 'left' ? -1 : 1)))
    }
    if (lantern && (key === 'left' || key === 'right')) {
      game.angle = Math.max(-1.3, Math.min(1.3, game.angle + (key === 'left' ? -.3 : .3)))
      paint()
    }
  }

  function keyboard(event: KeyboardEvent, down: boolean) {
    const key = keyMap[event.code]
    if (!key || (key === 'action' && event.target !== host.current)) return
    event.preventDefault()
    if (!down) pressed.current.delete(key)
    else {
      pressed.current.add(key)
      if (!event.repeat) control(key)
    }
  }

  function point(event: PointerEvent<HTMLDivElement>, shoot: boolean) {
    if (pulse) {
      const rect = event.currentTarget.getBoundingClientRect()
      state.current.aimX = ((event.clientX - rect.left) / rect.width) * 2 - 1
      state.current.aimY = 1 - ((event.clientY - rect.top) / rect.height) * 2
      if (shoot) fire()
    } else if (ember && shoot) control('action')
  }

  function restart() {
    state.current = initial()
    state.current.runner.started = true
    pressed.current.clear()
    setPaused(false)
    publishFeedback()
    paint()
    host.current?.focus({ preventScroll: true })
  }

  function pad(key: Control, label: string) {
    return <button type="button" className="button outline small" onPointerDown={event => {
      event.currentTarget.setPointerCapture(event.pointerId)
      pressed.current.add(key)
      control(key)
    }} onLostPointerCapture={() => pressed.current.delete(key)}
      onClick={event => {
        if (event.detail !== 0) return
        if (platform && key !== 'action') {
          const game = state.current
          advancePlatform(game.platform, .052, {
            x: Number(key === 'right') - Number(key === 'left'),
            z: Number(key === 'down') - Number(key === 'up'), jump: false,
          })
          paint()
          publishFeedback()
        } else control(key)
      }}>{label}</button>
  }

  if (unavailable) return <>
    <Scene name={id} alt="Still frame from the game" eager />
    <p className="hint" role="status">This demo needs graphics support that is unavailable in this browser.</p>
  </>

  return <section className="live-world" aria-label="Playable demo"
    onKeyDown={event => keyboard(event, true)} onKeyUp={event => keyboard(event, false)}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) pressed.current.clear() }}>
    <div className="world-canvas" ref={host} tabIndex={0} role="region" aria-label="Game screen"
      aria-describedby="play-instructions" onPointerDown={event => point(event, true)}
      onPointerMove={event => { if (event.pointerType === 'mouse') point(event, false) }}>
      {pulse && <span className="reticle" aria-hidden="true" ref={reticle} />}
      {paused && <span className="game-overlay">Paused</span>}
    </div>
    <div className="game-toolbar">
      <p className="game-readout" role="status">{feedback || describe()}</p>
      {runner && !state.current.runner.started
        ? <button type="button" className="button small" onClick={restart}>Start run</button>
        : !lantern && <>
          <button type="button" className="button outline small" onClick={() => { setPaused(!paused); pressed.current.clear() }}>
            {paused ? 'Resume game' : 'Pause game'}
          </button>
          <button type="button" className="button outline small" onClick={restart}>Restart</button>
        </>}
    </div>
    <p className="hint" id="play-instructions">{texts[id]}</p>
    <div className="world-controls">
      {(dune || lantern || platform) && pad('left', lantern ? 'Turn left' : 'Left')}
      {platform && pad('up', 'Forward')}
      {platform && pad('down', 'Back')}
      {(dune || lantern || platform) && pad('right', lantern ? 'Turn right' : 'Right')}
      {(platform || runner) && pad('action', 'Jump')}
    </div>
  </section>
}
