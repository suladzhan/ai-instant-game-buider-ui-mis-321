import * as T from 'three'

export const worldIds = ['dune-dash', 'cloudroot-peak', 'lantern-below'] as const
export type WorldId = typeof worldIds[number]
type Draw = (time: number, angle: number, lane: number) => void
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
  const fogColor = id === 'dune-dash' ? 0xe39d73 : id === 'cloudroot-peak' ? 0x779ea8 : 0x19374a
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
    return bot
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
    for (let i = 0; i < 36; i++) {
      const sign = i % 2 ? 1 : -1
      const x = (4 + random() * 19) * sign
      const z = 5 - random() * 65
      const h = random() * 7 + 1
      const w = random() * 5 + .7
      mesh(columnShape, i % 2 ? 0xa66150 : 0xc08059, x, h * .36, z, w, h, w)
      if (i % 4 === 0) mesh(topShape, 0xd5966c, x, h * .79, z, w * .86, .5, w * .85)
      rock(0x98664d, sign * (3.3 + random() * 5), .21, z + 1, .6, .4, .7)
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
    return (t, angle, lane) => {
      const phase = t * TAU / 6
      gates.forEach((gate, i) => { gate.position.z = 5.5 - ((i * 5 + 40 - (t * 40 / 6) % 40) % 40) })
      pilot.position.set(lane * 1.65 + Math.sin(phase) * .74, .12 + .12 * Math.abs(Math.sin(phase * 4)), 2)
      pilot.rotation.z = -Math.sin(phase) * .14
      shadow.position.x = pilot.position.x
      camera.position.set(5.1 + Math.sin(phase) * .7 + angle * 2.8, 4.5, 10)
      camera.lookAt(.15, 1.25, -8.6)
    }
  }

  function cloudroot(): Draw {
    const islands = [
      [-5.4, .3, -2, 3.2], [-1.25, 1.25, -4.2, 1.3], [1.1, 2.0, -5.5, 1.1],
      [3.8, 2.95, -7.2, 1.55], [6.4, 3.95, -9.1, 2.55],
    ]
    const platforms = islands.map(([x,y,z,radius], i) => {
      const group = new T.Group()
      group.position.set(x,y,z)
      scene.add(group)
      mesh(topShape, 0x88b686, 0, 0, 0, radius, .55, radius, group)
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
    const rings = platforms.slice(1,4).map(platform => mesh(ringShape, 0xfad186, 0, .92, 0, .9, .9, .9, platform))
    return (t, angle) => {
      const phase = t * TAU / 6
      clouds.forEach(({ cloud, x },i) => { cloud.position.x = x + 1.4 * Math.sin(phase + i * .4) })
      platforms.forEach((platform,i) => { platform.position.y = islands[i][1] + .13 * Math.sin(phase + i * .55) })
      rings.forEach((ring,i) => { ring.rotation.y = phase + i })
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
      camera.position.set(4.2 + Math.sin(phase)*.65 + angle*2, 3.75, 8.6)
      camera.lookAt(-.15, 1.45, -5)
    }
  }

  const draw = id === 'dune-dash' ? desert() : id === 'cloudroot-peak' ? cloudroot() : lantern()
  return {
    resize(width: number, height: number) {
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    },
    draw(time: number, angle = 0, lane = 0) {
      draw(time, angle, lane)
      renderer.render(scene, camera)
    },
    dispose() {
      geometries.forEach(value => value.dispose())
      materials.forEach(value => value.dispose())
      extraMaterials.forEach(value => value.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
