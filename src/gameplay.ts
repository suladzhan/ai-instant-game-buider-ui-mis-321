export const platforms = [
  { x: -5.4, y: .3, z: -2, radius: 3.2 },
  { x: -1.25, y: 1.25, z: -4.2, radius: 1.3 },
  { x: 1.1, y: 2, z: -5.5, radius: 1.1 },
  { x: 3.8, y: 2.95, z: -7.2, radius: 1.55 },
  { x: 6.4, y: 3.95, z: -9.1, radius: 2.55 },
] as const

export const platformTop = .275
export const cloudCoins = platforms.map((platform, i) => ({
  x: platform.x + (i === 0 ? .85 : 0),
  y: platform.y + platformTop + .56,
  z: platform.z + (i === 4 ? .65 : 0),
}))

export function createPlatformRun() {
  const { x, y, z } = platforms[0]
  return { x, y: y + platformTop, z, vy: 0, heading: 0, speed: 0, grounded: true,
    checkpoint: 0, collected: new Set<number>(), falls: 0, finished: false, hint: '' }
}

export type PlatformRun = ReturnType<typeof createPlatformRun>
type Movement = { x: number; z: number; jump: boolean }
const elevation = (n: number) => platforms[n].y + platformTop

export function advancePlatform(state: PlatformRun, dt: number, move: Movement) {
  if (state.finished) return
  const magnitude = Math.max(1, Math.hypot(move.x, move.z))
  const dx = move.x / magnitude
  const dz = move.z / magnitude
  state.speed = Math.hypot(dx, dz)
  if (state.speed) state.heading = Math.atan2(dx, dz)

  if (move.jump && state.grounded) {
    state.grounded = false
    state.vy = 7.85
    state.hint = ''
  }

  state.x += dx * 4.35 * dt
  state.z += dz * 4.35 * dt
  const from = state.y
  state.vy -= 16.7 * dt
  state.y += state.vy * dt
  state.grounded = false
  if (state.vy <= 0) {
    for (let i = platforms.length - 1; i >= 0; i--) {
      const { x, z, radius } = platforms[i]
      const top = elevation(i)
      if (from + .015 >= top && state.y <= top && Math.hypot(state.x - x, state.z - z) <= radius * .91) {
        state.y = top
        state.vy = 0
        state.grounded = true
        state.checkpoint = Math.max(state.checkpoint, i)
        break
      }
    }
  }

  if (state.y < -5) {
    const safe = platforms[state.checkpoint]
    Object.assign(state, { x: safe.x, y: elevation(state.checkpoint), z: safe.z, vy: 0, grounded: true, falls: state.falls + 1 })
    state.hint = 'Back at your checkpoint.'
  }

  for (let i = 0; i < cloudCoins.length; i++) {
    const coin = cloudCoins[i]
    if (!state.collected.has(i) && Math.hypot(state.x - coin.x, state.z - coin.z) < .58
      && Math.abs(state.y + .56 - coin.y) < .75) {
      state.collected.add(i)
      state.hint = ''
    }
  }

  const end = platforms[platforms.length - 1]
  if (state.grounded && Math.hypot(state.x - end.x - .8, state.z - end.z + .62) < .92) {
    state.finished = state.collected.size === cloudCoins.length
    if (!state.finished) state.hint = 'The summit gate opens when you bring all five coins.'
  }
}

export const duneRows = [
  { depth: 13, hazard: -1, coin: 0 }, { depth: 23, hazard: 0, coin: 1 },
  { depth: 33, hazard: 1, coin: 0 }, { depth: 44, hazard: 0, coin: -1 },
  { depth: 55, hazard: -1, coin: 0 }, { depth: 67, hazard: 0, coin: 1 },
  { depth: 78, hazard: 1, coin: 0 }, { depth: 90, hazard: 0, coin: -1 },
] as const
export const emberRows = [
  { depth: 13, hazard: 0, coin: 0 }, { depth: 23, hazard: 0, coin: 0 },
  { depth: 35, hazard: 0, coin: 0 }, { depth: 47, hazard: 0, coin: 0 },
  { depth: 61, hazard: 0, coin: 0 }, { depth: 73, hazard: 0, coin: 0 },
  { depth: 86, hazard: 0, coin: 0 }, { depth: 98, hazard: 0, coin: 0 },
] as const
export const laneWidth = 1.72
export const barrierWidth = 1.06
export const barrierHeight = .78

export function createRunner() {
  return { distance: 0, x: 0, lane: 0, y: 0, vy: 0, collected: new Set<number>(),
    started: false, crashed: false, finished: false }
}

export type Runner = ReturnType<typeof createRunner>

export function advanceRunner(state: Runner, dt: number, jump: boolean, ember = false) {
  if (!state.started || state.crashed || state.finished) return
  const rows = ember ? emberRows : duneRows
  const from = state.distance
  const landed = state.y <= 0
  if (jump && landed) state.vy = ember ? 7.5 : 7.2
  state.distance += dt * (ember ? 8 : 8.6)
  state.x += (state.lane * laneWidth - state.x) * (1 - Math.exp(-18 * dt))
  state.y = Math.max(0, state.y + state.vy * dt)
  state.vy = state.y > 0 ? state.vy - 17 * dt : 0

  for (let i = 0; i < rows.length; i++) {
    const { depth, hazard, coin } = rows[i]
    const near = from <= depth + .56 && state.distance >= depth - .56
    if (!near) continue
    if (Math.abs(state.x - hazard * laneWidth) < barrierWidth / 2 + .27 && state.y < barrierHeight - .055) {
      state.crashed = true
      return
    }
    const coinY = ember ? 1.55 : .69
    if (Math.abs(state.x - coin * laneWidth) < .7 && Math.abs(state.y + .5 - coinY) < .85) {
      state.collected.add(i)
    }
  }

  state.finished = state.distance > rows[rows.length - 1].depth + 7
}
