import * as T from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { barrierHeight, barrierWidth, cloudCoins, duneRows, laneWidth, platforms as cloudLayout, type PlatformRun, type Runner } from './gameplay.ts'

export const worldIds = ['dune-dash', 'cloudroot-peak', 'lantern-below', 'pulse-range'] as const
export type WorldId = typeof worldIds[number]
export type ArcadeFrame = { runner?: Runner; platform?: PlatformRun; pulse?: Set<number> }
type Draw = (time: number, angle: number, lane: number, frame?: ArcadeFrame) => void
const TAU = 2 * Math.PI
const blend = (a: number, b: number, t: number) => a + (b - a) * t

function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function createWorld(canvas: HTMLCanvasElement, id: WorldId, capture = false) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: capture, alpha: false })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.3
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(43, 16 / 9, .1, 150)
  const random = seeded(81)
  const materials = new Map<number, T.MeshStandardMaterial>()
  const boxShape = new T.BoxGeometry()
  const rockShape = new T.IcosahedronGeometry(1, 0)
  const columnShape = new T.CylinderGeometry(.84, 1, 1, 7)
  const topShape = new T.CylinderGeometry(1, .78, 1, 7)
  const coneShape = new T.ConeGeometry(1, 1, 7)
  const ringShape = new T.TorusGeometry(.37, .08, 5, 12)
  const geometries = [boxShape, rockShape, columnShape, topShape, coneShape, ringShape]
  const extraMaterials: T.Material[] = []
  const loader = new GLTFLoader()
  const models = new Map<string, Promise<GLTF>>()
  const loaded = new Set<T.Object3D>()
  let disposed = false
  const mixers: T.AnimationMixer[] = []
  let lastTime = 0
  let targets: T.Object3D[] = []

  function releaseModel(root: T.Object3D) {
    const shapes = new Set<T.BufferGeometry>()
    const surfaces = new Set<T.Material>()
    const maps = new Set<T.Texture>()
    root.traverse(object => {
      if (!(object instanceof T.Mesh)) return
      shapes.add(object.geometry)
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        surfaces.add(material)
        if (material.map) maps.add(material.map)
      }
    })
    shapes.forEach(item => item.dispose())
    maps.forEach(item => item.dispose())
    surfaces.forEach(item => item.dispose())
  }

  function model(name: string, parent: T.Object3D, width: number, height: number, depth: number, base = false,
    ready?: (asset: T.Object3D, data: GLTF) => void) {
    let request = models.get(name)
    if (!request) {
      request = loader.loadAsync(`${import.meta.env.BASE_URL}models/${name}.glb`).then(data => {
        if (disposed) releaseModel(data.scene)
        else loaded.add(data.scene)
        return data
      })
      models.set(name, request)
    }
    void request.then(data => {
      if (disposed) return
      const asset = name === 'character' ? data.scene : data.scene.clone()
      const bounds = new T.Box3().setFromObject(asset)
      const size = bounds.getSize(new T.Vector3())
      const center = bounds.getCenter(new T.Vector3())
      const nest = new T.Group()
      nest.add(asset)
      parent.add(nest)
      nest.scale.set(width / size.x, height / size.y, depth / size.z)
      asset.position.sub(center)
      if (base) asset.position.y += size.y / 2
      ready?.(asset, data)
    }).catch(() => { /* The procedural fallback stays visible if a model is unavailable. */ })
  }
  const fogColor = id === 'dune-dash' ? 0xe39d73 : id === 'cloudroot-peak' ? 0x779ea8 : id === 'pulse-range' ? 0x102635 : 0x19374a
  scene.background = new T.Color(fogColor)
  scene.fog = new T.FogExp2(fogColor, id === 'lantern-below' ? .046 : .033)
  const ambient = new T.HemisphereLight(id === 'dune-dash' ? 0xffe8bf : 0xe6f8ff, 0x4b375c, 2)
  const sun = new T.DirectionalLight(id === 'lantern-below' ? 0x85c8e7 : 0xffdda9, 2.6)
  sun.position.set(-7, 12, 9)
  scene.add(ambient, sun)

  function mesh(shape: T.BufferGeometry, color: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, parent: T.Object3D = scene) {
    let material = materials.get(color)
    if (!material) {
      material = new T.MeshStandardMaterial({ color, roughness: .89, flatShading: true })
      materials.set(color, material)
    }
    const object = new T.Mesh(shape, material)
    object.position.set(x, y, z)
    object.scale.set(sx, sy, sz)
    parent.add(object)
    return object
  }

  const box = (color: number, x: number, y: number, z: number, w: number, h: number, d: number, parent?: T.Object3D) =>
    mesh(boxShape, color, x, y, z, w, h, d, parent)
  const rock = (color: number, x: number, y: number, z: number, w: number, h: number, d: number, parent?: T.Object3D) =>
    mesh(rockShape, color, x, y, z, w, h, d, parent)

  function actor(color: number, parent: T.Object3D = scene) {
    const bot = new T.Group()
    parent.add(bot)
    box(color, 0, .52, 0, .68, .61, .54, bot)
    box(color, 0, 1.03, 0, .78, .58, .65, bot)
    box(0x19323a, 0, 1.06, .345, .63, .32, .07, bot)
    box(0xb7f0d4, -.145, 1.08, .388, .089, .095, .022, bot)
    box(0xb7f0d4, .145, 1.08, .388, .089, .095, .022, bot)
    box(0x293c47, -.23, .13, 0, .21, .28, .53, bot)
    box(0x293c47, .23, .13, 0, .21, .28, .53, bot)
    box(0xd1e2d7, -.45, .55, 0, .19, .42, .31, bot)
    box(0xd1e2d7, .45, .55, 0, .19, .42, .31, bot)
    const fallback = [...bot.children]
    let current: T.AnimationAction | undefined
    const actions = new Map<string, T.AnimationAction>()
    model('character', bot, .92, 1.32, .63, true, (asset, data) => {
      fallback.forEach(part => { part.visible = false })
      const mixer = new T.AnimationMixer(asset)
      mixers.push(mixer)
      for (const clip of data.animations) actions.set(clip.name, mixer.clipAction(clip))
      bot.userData.pose('idle')
    })
    bot.userData.pose = (name: string) => {
      const next = actions.get(name)
      if (!next || current === next) return
      current?.fadeOut(.13)
      next.reset().fadeIn(.13).play()
      current = next
    }
    return bot
  }

  function pickup(parent: T.Object3D, x: number, y: number, z: number) {
    const holder = new T.Group()
    holder.position.set(x,y,z)
    parent.add(holder)
    const placeholder = mesh(ringShape, 0xffc160, 0, 0, 0, .7, .7, .7, holder)
    model('coin', holder, .52, .52, .15, false, () => { placeholder.visible = false })
    return holder
  }

  function glow(color: number, radius: number, x: number, y: number, z: number, parent: T.Object3D = scene) {
    const material = new T.MeshBasicMaterial({ color, fog: true })
    extraMaterials.push(material)
    const core = new T.Mesh(rockShape, material)
    core.position.set(x, y, z)
    core.scale.setScalar(radius)
    parent.add(core)
    return core
  }

  function desert(): Draw {
    box(0xa86c46, 0, -.31, -15, 65, .55, 90)
    box(0x6b4948, 0, -.02, -21, 6, .15, 70)
    for (const x of [-3, 3]) {
      box(0xc89c67, x, .09, -21, .16, .16, 68)
    }
    for (let i = 0; i < 26; i++) {
      const z = 10 - i * 2.5
      for (const x of [-1, 1]) box(0xc79465, x, .064, z, .045, .024, .82)
    }
    const terrain: { piece: T.Object3D; z: number }[] = []
    function anchor(piece: T.Object3D) {
      terrain.push({ piece, z: piece.position.z })
    }
    for (let i = 0; i < 36; i++) {
      const sign = i % 2 ? 1 : -1
      const x = (4 + random() * 19) * sign
      const z = 5 - random() * 65
      const h = random() * 7 + 1
      const w = random() * 5 + .7
      anchor(mesh(columnShape, i % 2 ? 0xa66150 : 0xc08059, x, h * .36, z, w, h, w))
      if (i % 4 === 0) anchor(mesh(topShape, 0xd5966c, x, h * .79, z, w * .86, .5, w * .85))
      anchor(rock(0x98664d, sign * (3.3 + random() * 5), .21, z + 1, .6, .4, .7))
    }
    const sunDisc = glow(0xffdaa1, 3.7, -16, 11, -46)
    sunDisc.scale.z = 1
    const gates = Array.from({ length: 8 }, (_, i) => {
      const gate = new T.Group()
      scene.add(gate)
      for (const x of [-2.76, 2.76]) {
        box(0x8b574a, x, 1.48, 0, .43, 3.15, .56, gate)
        box(0xf3ba73, x, 2.55, .34, .21, .48, .06, gate)
      }
      box(0x9e684b, 0, 3.16, 0, 5.92, .34, .58, gate)
      box(0xf5be78, 0, 3.18, .33, 1.15, .15, .05, gate)
      box(0xb67453, [-1.8, 1.8, 0][i%3], .42, 0, 1.45, .8, .8, gate)
      return gate
    })
    const pilot = actor(0x63c3ad)
    pilot.scale.setScalar(.7)
    pilot.rotation.y = Math.PI + .25
    const shadow = box(0x51383b, 0, .074, 2, .82, .02, .65)
    const rows = duneRows.map(row => {
      const group = new T.Group()
      scene.add(group)
      const barrier = box(0xb67453, row.hazard * laneWidth, barrierHeight / 2, 0, barrierWidth, barrierHeight, .65, group)
      box(0xf0bd72, row.hazard * laneWidth, barrierHeight - .1, .335, barrierWidth * .82, .13, .05, group)
      const crate = new T.Group()
      crate.position.copy(barrier.position)
      group.add(crate)
      model('brick', crate, barrierWidth, barrierHeight, .65, false, () => { barrier.visible = false })
      const coin = pickup(group, row.coin * laneWidth, .69, 0)
      return { group, coin, depth: row.depth }
    })
    const roadMarkers = Array.from({ length: 10 }, (_, i) => box(0xc79566, i % 2 ? 2.9 : -2.9, .07, 0, .06, .03, 1.6))

    const finish = new T.Group()
    scene.add(finish)
    for (const x of [-2.75, 2.75]) {
      box(0x9a6751, x, 1.55, 0, .34, 3.1, .56, finish)
      box(0xffcb85, x, 2.2, .31, .12, 1.08, .04, finish)
    }
    box(0xbd845c, 0, 3.14, 0, 5.84, .39, .57, finish)
    for (let i = 0; i < 12; i++) {
      box(i % 2 ? 0xffd89e : 0x825940, -2.62 + i * .47, .07, 0, .45, .034, .72, finish)
    }

    return (t, angle, lane, frame) => {
      const run = frame?.runner
      finish.visible = Boolean(run)
      if (run) finish.position.z = 2 + run.distance - (duneRows[duneRows.length - 1].depth + 7)
      for (const { piece, z } of terrain) {
        piece.position.z = !run ? z : 8 - ((8 - z - (run.distance % 67) + 67) % 67)
      }
      for (const gate of gates) gate.visible = !run
      for (const roadMarker of roadMarkers) roadMarker.visible = Boolean(run)
      for (const row of rows) row.group.visible = Boolean(run)
      if (run) {
        rows.forEach(({ group, coin, depth }, index) => {
          group.position.z = 2 + run.distance - depth
          group.visible = group.position.z < 4.5
          coin.visible = !run.collected.has(index)
          coin.rotation.y = t * 3.2
        })
        roadMarkers.forEach((marker, i) => { marker.position.z = 3 - ((i * 2.3 + 23 - (run.distance % 23)) % 23) })
        pilot.position.set(run.x, .06 + run.y, 2)
        pilot.rotation.set(0, Math.PI, 0)
        pilot.userData.pose(run.y > 0 ? 'jump' : run.started && !run.crashed && !run.finished ? 'walk' : 'idle')
        shadow.position.x = run.x
        camera.position.set(run.x * .17, 3.8, 7.35)
        camera.lookAt(run.x * .18, 1.06, -9.5)
        return
      }
      const phase = t * TAU / 6
      gates.forEach((gate, i) => { gate.position.z = 5.5 - ((i * 5 + 40 - (t * 40 / 6) % 40) % 40) })
      pilot.position.set(lane * 1.65 + Math.sin(phase) * .74, .12 + .12 * Math.abs(Math.sin(phase * 4)), 2)
      pilot.rotation.z = -Math.sin(phase) * .14
      pilot.userData.pose('walk')
      shadow.position.x = pilot.position.x
      camera.position.set(5.1 + Math.sin(phase) * .7 + angle * 2.8, 4.5, 10)
      camera.lookAt(.15, 1.25, -8.6)
    }
  }

  function cloudroot(): Draw {
    const islands = cloudLayout.map(({ x, y, z, radius }) => [x, y, z, radius])
    const platforms = islands.map(([x,y,z,radius], i) => {
      const group = new T.Group()
      group.position.set(x,y,z)
      scene.add(group)
      const top = mesh(topShape, 0x88b686, 0, 0, 0, radius, .55, radius, group)
      model('platform-grass-large-round', group, radius * 2, .55, radius * 2, false, () => { top.visible = false })
      const underside = mesh(coneShape, i % 2 ? 0x6a788c : 0x87939f, 0, -.99, 0, radius * .89, 1.9, radius * .89, group)
      underside.rotateX(Math.PI)
      if (i === 0 || i === 4) {
        for (let j = 0; j < 4; j++) {
          const tx = -radius * .62 + j * .59
          const tz = -radius * .39 + (j%2) * .5
          box(0xa57a60, tx, .64, tz, .2, .74, .22, group)
          mesh(coneShape, j % 2 ? 0x579286 : 0x649883, tx, 1.36, tz, .68, 1.4, .68, group)
        }
      }
      if (i === 4) {
        for (const x of [.26, 1.34]) box(0xe1e0c5, x, 1.04, 0, .23, 1.58, .26, group)
        box(0xe4dcbf, .8, 1.9, 0, 1.55, .27, .47, group)
        glow(0xf9cc79, .24, .8, 1.37, 0, group)
        const banner = new T.Group()
        banner.position.set(1.64, .26, -.2)
        group.add(banner)
        model('flag', banner, .55, 1.15, .35, true)
      }
      return group
    })
    const clouds = Array.from({ length: 22 }, (_, i) => {
      const x = -20 + random() * 40
      const y = -4 + random()*2
      const z = -24 + random()*28
      return {
        x,
        cloud: rock(i % 3 ? 0xddece7 : 0xb7cfd7, x, y, z, 2+random()*2, .6+random()*.55, 1.3+random()),
      }
    })
    const bot = actor(0xf1be63)
    bot.rotation.y = .75
    const coins = cloudCoins.map((coin, i) => pickup(platforms[i], coin.x - islands[i][0], coin.y - islands[i][1], coin.z - islands[i][2]))
    return (t, angle, _lane, frame) => {
      const phase = t * TAU / 6
      clouds.forEach(({ cloud, x },i) => { cloud.position.x = x + 1.4 * Math.sin(phase + i * .4) })
      const run = frame?.platform
      platforms.forEach((platform,i) => { platform.position.y = islands[i][1] + (run ? 0 : .13 * Math.sin(phase + i * .55)) })
      coins.forEach((coin, i) => {
        coin.visible = !run?.collected.has(i)
        coin.rotation.y = t * 3.2 + i
      })
      if (run) {
        bot.position.set(run.x, run.y, run.z)
        bot.rotation.y = run.heading
        bot.userData.pose(!run.grounded ? 'jump' : run.speed > 0 ? 'walk' : 'idle')
        camera.position.set(run.x + 2.45, Math.max(-.1, run.y) + 4.7, run.z + 7.7)
        camera.lookAt(run.x + .95, Math.max(-1, run.y) + .32, run.z - 2.2)
        return
      }
      bot.userData.pose('jump')
      const progress = (1 - Math.cos(phase)) * 1.46
      const step = Math.floor(progress)
      const f = progress - step
      const a = platforms[step].position
      const b = platforms[step + 1].position
      bot.position.set(blend(a.x,b.x,f), blend(a.y,b.y,f) + .29 + .85*Math.sin(f*Math.PI), blend(a.z,b.z,f))
      camera.position.set(8.1 + Math.sin(phase) * 1.5 + angle * 3.4, 7.9, 11.8 - angle * 1.4)
      camera.lookAt(.3, 1, -5.2)
    }
  }

  function lantern(): Draw {
    box(0x2d4657, 0, -.42, -7, 29, .75, 47)
    box(0x49777e, 0, -.09, -9, 5.2, .34, 31)
    for (let i = 0; i < 20; i++) {
      box(i%2 ? 0x608c8a : 0x527d84, i%2 ? .94 : -.91, .092, 5 - i*1.62, 1.65, .11, 1.42)
    }
    for (let i = 0; i < 30; i++) {
      const x = (i%2 ? 1 : -1)*(5 + random()*9)
      const z = 9 - random()*38
      const h = 4 + random()*7
      rock(i%3 ? 0x28475c : 0x3a6572, x,h*.25,z,2+random()*3,h,.9+random()*4)
    }
    const lamps: ReturnType<typeof glow>[] = []
    for (const z of [2, -4.1, -10, -16, -22]) {
      const left = -3.15, right = 3.15
      for (const x of [left,right]) {
        box(0x5a8284, x, 1.55, z, .63, 3.2, .71)
        box(0x78968c, x, .19, z, .96, .38, 1)
        box(0x78968c, x, 3.12, z, .92, .36, .97)
        const light = glow(0xffbf6c, .18, x, 2.46, z+.47)
        lamps.push(light)
        box(0x7d5a4b, x, 2.23, z+.43, .31, .13, .24)
      }
      box(0x638687, 0, 3.75, z, 6.86, .38, .73)
      box(0x7e9990, 0, 3.97, z, 2.51, .15, .85)
    }
    const bot = actor(0xe0a962)
    bot.scale.setScalar(.68)
    const sparks = Array.from({ length: 28 }, () => ({
      x: random()*6-3, y: .6+random()*2.2, z: 4.5-random()*17, offset: random()*TAU,
      object: glow(0xf6b86e, .022+random()*.034, 0,0,0),
    }))
    const warm = new T.PointLight(0xffa95d, 20, 8, 2)
    warm.position.set(-2,2.32,.8)
    scene.add(warm)
    return (t, angle) => {
      const phase = t * TAU / 6
      lamps.forEach((lamp,i) => lamp.scale.setScalar(.18 + .026*Math.sin(i+phase*3)))
      sparks.forEach(({ x,y,z,offset,object }) => object.position.set(x+.3*Math.sin(phase+offset), y+.21*Math.cos(phase+offset), z+.4*Math.sin(phase+offset)))
      bot.position.set(.45 + Math.sin(phase)*.5, .12 + .045*Math.abs(Math.sin(phase*6)), .3 + Math.cos(phase)*1.65)
      bot.rotation.y = -.5 + Math.sin(phase)*.5
      bot.userData.pose('walk')
      camera.position.set(4.2 + Math.sin(phase)*.65 + angle*2, 3.75, 8.6)
      camera.lookAt(-.15, 1.45, -5)
    }
  }

  function pulseRange(): Draw {
    scene.fog = new T.FogExp2(0x102635, .043)
    sun.color.setHex(0xa1e9ff)
    box(0x253f51, 0, -.29, -12, 21, .54, 37)
    box(0x3c6972, 0, -.035, -13, 5.2, .08, 30)
    box(0x233546, 0, 4.25, -29, 22, 8.5, .55)
    for (let i = 0; i < 9; i++) {
      const z = 2.5 - i * 3.6
      for (const side of [-1, 1]) {
        box(0x335563, side * 7.4, 2.55, z, .47, 5.2, .64)
        box(0x557681, side * 7.05, .4, z - 1.3, 1.05, .82, 2.42)
        box(0x76c5ad, side * 7.12, 2.8, z + .05, .085, 1.5, .16)
        box(0xdfa765, side * 2.61, .03, z, .11, .03, 1.48)
      }
      if (i % 2 === 0) box(0x4d6875, 0, 5.25, z, 14.6, .2, .25)
    }
    for (const x of [-3.6, 3.6]) {
      box(0x45647d, x, .35, -14, 1.6, .7, 1.8)
      box(0x78b8bc, x, .75, -14, 1.7, .13, 1.9)
    }
    const positions = [[0, 1.63, -9], [-2.9, 2.0, -10.75], [3.1, 1.65, -13], [-4.15, 1.7, -17.7], [4.45, 2.7, -19]]
    const drones = positions.map(([x, y, z], i) => {
      const body = new T.Group()
      body.position.set(x, y, z)
      scene.add(body)
      const eye = glow(0xffc777, .325, 0, 0, 0, body)
      const rings = mesh(ringShape, i % 2 ? 0xa5e8d8 : 0x76d7dd, 0, 0, -.04, 1.65, 1.65, 1.65, body)
      for (const side of [-1, 1]) {
        const wing = box(0x62858d, side * .57, -.11, -.16, .53, .19, .3, body)
        wing.rotation.z = side * .19
      }
      const proxy = new T.Mesh(rockShape, new T.MeshBasicMaterial({visible:false}))
      proxy.scale.set(.68, .51, .45)
      body.add(proxy)
      extraMaterials.push(proxy.material)
      return { body, eye, rings, proxy }
    })
    targets = drones.map(drone => drone.proxy)
    const instrument = new T.Group()
    camera.add(instrument)
    scene.add(camera)
    box(0x294957, .34, -.26, -.78, .26, .21, .33, instrument)
    box(0x65c5bd, .34, -.153, -.86, .14, .045, .23, instrument)
    box(0xebd09e, .34, -.15, -.74, .08, .06, .085, instrument)
    return (t, _angle, _lane, frame) => {
      const tagged = frame?.pulse
      const phase = t * TAU / 6
      drones.forEach(({ body, eye, rings, proxy }, i) => {
        const [x, y, z] = positions[i]
        body.visible = proxy.visible = !tagged?.has(i)
        body.position.x = x + (i ? .54 * Math.sin(phase + i * .63) : 0)
        body.position.y = y + (i ? .16 * Math.sin(phase + i) : 0)
        body.position.z = z
        eye.rotation.y = phase + .5
        rings.rotation.z = -phase * (i % 2 ? 1 : 2)
      })
      camera.position.set(0, 1.63, 1.95)
      camera.lookAt(0, 1.63, -14)
      instrument.position.y = .009 * Math.sin(phase)
    }
  }

  const draw = id === 'dune-dash' ? desert() : id === 'cloudroot-peak' ? cloudroot() : id === 'pulse-range' ? pulseRange() : lantern()
  return {
    ready: () => Promise.allSettled(models.values()),
    resize(width: number, height: number) {
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    },
    draw(time: number, angle = 0, lane = 0, frame?: ArcadeFrame) {
      const delta = Math.max(0, Math.min(time - lastTime, .06))
      mixers.forEach(mixer => mixer.update(delta))
      lastTime = time
      draw(time, angle, lane, frame)
      renderer.render(scene, camera)
    },
    hit(x: number, y: number) {
      const ray = new T.Raycaster()
      ray.setFromCamera(new T.Vector2(x, y), camera)
      const hit = ray.intersectObjects(targets.filter(target => target.visible), false)[0]
      return hit ? targets.indexOf(hit.object) : -1
    },
    dispose() {
      disposed = true
      loaded.forEach(releaseModel)
      mixers.forEach(mixer => mixer.stopAllAction())
      geometries.forEach(value => value.dispose())
      materials.forEach(value => value.dispose())
      extraMaterials.forEach(value => value.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
