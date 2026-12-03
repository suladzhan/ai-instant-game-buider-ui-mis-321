import { useEffect, useRef, useState } from 'react'
import { createWorld, type WorldId } from './world.ts'
import { Scene } from './ui.tsx'
import { useMotion } from './preview.tsx'

export default function LiveWorld({ id }: { id: WorldId }) {
  const host = useRef<HTMLDivElement>(null)
  const position = useRef({ angle: 0, lane: 0 })
  const world = useRef<ReturnType<typeof createWorld> | null>(null)
  const elapsed = useRef(.65)
  const visible = useRef(false)
  const [unavailable, setUnavailable] = useState(false)
  const { enabled } = useMotion()

  useEffect(() => {
    const element = host.current
    if (!element) return
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    let model
    try {
      model = createWorld(canvas, id)
    } catch {
      setUnavailable(true)
      return
    }
    world.current = model
    element.append(canvas)
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const ratio = Math.min(window.devicePixelRatio, 1.5)
      if (!width || !height) return
      model.resize(Math.round(width * ratio), Math.round(height * ratio))
      model.draw(elapsed.current, position.current.angle, position.current.lane)
    })
    observer.observe(element)
    const intersection = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting
    }, { threshold: .12 })
    intersection.observe(element)
    return () => {
      observer.disconnect()
      intersection.disconnect()
      visible.current = false
      world.current = null
      canvas.remove()
      model.dispose()
    }
  }, [id])

  useEffect(() => {
    if (!enabled) return
    let frame = 0
    let last = 0
    const tick = (now: number) => {
      if (visible.current && !document.hidden) {
        if (last) elapsed.current += Math.min(now - last, 50) / 1000
        world.current?.draw(elapsed.current, position.current.angle, position.current.lane)
        last = now
      } else {
        last = 0
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [enabled])

  function turn(direction: number) {
    const next = position.current
    if (id === 'dune-dash') next.lane = Math.max(-1, Math.min(1, next.lane + direction))
    else next.angle = Math.max(-1.3, Math.min(1.3, next.angle + direction * .3))
    world.current?.draw(elapsed.current, next.angle, next.lane)
  }

  if (unavailable) return <>
    <Scene name={id} alt="Still frame of the 3D scene" eager />
    <p className="hint" role="status">Interactive 3D is unavailable in this browser.</p>
  </>
  const action = id === 'dune-dash' ? 'Steer' : 'Turn'
  return <div className="live-world">
    <div className="world-canvas" ref={host} />
    <div className="world-controls" onKeyDown={event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      turn(event.key === 'ArrowLeft' ? -1 : 1)
    }}>
      <button type="button" className="button outline small" onClick={() => turn(-1)}>{action} left</button>
      <button type="button" className="button outline small" onClick={() => turn(1)}>{action} right</button>
    </div>
  </div>
}
