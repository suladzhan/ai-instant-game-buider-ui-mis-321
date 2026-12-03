import test from 'node:test'
import assert from 'node:assert/strict'
import { advancePlatform, advanceRunner, cloudCoins, createPlatformRun, createRunner, duneRows, emberRows, platforms } from '../src/gameplay.ts'

const dt = 1 / 120
const walk = (state, destination, count, jump = false) => {
  for (let i = 0; i < count; i++) {
    const x = destination.x - state.x
    const z = destination.z - state.z
    const distance = Math.hypot(x, z)
    const step = Math.max(distance, 4.35 * dt)
    advancePlatform(state, dt, { x: x / step, z: z / step, jump: jump && i === 0 })
  }
}

test('all Cloudroot pickups and the summit are reachable with the normal movement rules', () => {
  const game = createPlatformRun()
  walk(game, cloudCoins[0], 35)
  walk(game, cloudCoins[0], 30)
  assert.equal(game.collected.size, 1)
  walk(game, { x: -3.26, z: -2.98 }, 70)
  for (const platform of platforms.slice(1)) walk(game, platform, 125, true)
  walk(game, { x: 7.2, z: -9.72 }, 70)
  assert.equal(game.collected.size, cloudCoins.length)
  assert.equal(game.finished, true)
  assert.equal(game.falls, 0)
})

test('falls reset to the last platform and keep collected coins', () => {
  const game = createPlatformRun()
  walk(game, cloudCoins[0], 35)
  walk(game, { x: -3.26, z: -2.98 }, 70)
  walk(game, platforms[1], 125, true)
  walk(game, { x: -1.25, z: -32 }, 155)
  assert.equal(game.checkpoint, 1)
  assert.equal(game.falls, 1)
  assert.equal(game.collected.size, 2)
  assert.ok(game.hint.includes('checkpoint'))
})

test('Dune blocks the occupied lane and lets the player collect coins in clear lanes', () => {
  const crash = createRunner()
  crash.started = true
  crash.lane = duneRows[0].hazard
  for (let i = 0; i < 200; i++) advanceRunner(crash, dt, false)
  assert.equal(crash.crashed, true)
  assert.equal(crash.collected.size, 0)

  const clear = createRunner()
  clear.started = true
  for (let i = 0; i < 1500 && !clear.finished && !clear.crashed; i++) {
    const next = duneRows.find(row => row.depth > clear.distance - 1)
    if (next) clear.lane = next.coin
    advanceRunner(clear, dt, false)
  }
  assert.equal(clear.crashed, false)
  assert.equal(clear.finished, true)
  assert.equal(clear.collected.size, duneRows.length)
})

test('Emberline jumps clear visible obstacles and the route can be finished', () => {
  const game = createRunner()
  game.started = true
  let jumps = 0
  for (let i = 0; i < 1800 && !game.finished && !game.crashed; i++) {
    const next = emberRows[jumps]
    const fire = Boolean(next && game.distance >= next.depth - 3.35)
    advanceRunner(game, dt, fire, true)
    if (fire) jumps++
  }
  assert.equal(game.crashed, false)
  assert.equal(game.finished, true)
  assert.equal(game.collected.size, emberRows.length)
})
