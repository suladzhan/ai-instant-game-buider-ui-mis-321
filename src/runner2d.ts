import { barrierHeight, barrierWidth, emberRows, type Runner } from './gameplay.ts'

export function createCanvasRunner(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is unavailable')
  const runner = new Image()
  const coin = new Image()
  runner.src = `${import.meta.env.BASE_URL}art/astronaut.png`
  coin.src = `${import.meta.env.BASE_URL}art/coin.png`
  const W = 420, H = 236, floor = 172, player = 109, scale = 18
  function rect(x: number, y: number, w: number, h: number, color: string) {
    ctx!.fillStyle = color
    ctx!.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function hills(distance: number, factor: number, altitude: number, color: string) {
    ctx!.fillStyle = color
    ctx!.beginPath()
    ctx!.moveTo(0, H)
    for (let x = 0; x <= W; x += 5) {
      const phase = (x + distance * factor) / 33
      ctx!.lineTo(x, altitude + Math.round(Math.sin(phase) * 2 + Math.sin(phase * .44) * 4) * 5)
    }
    ctx!.lineTo(W, H)
    ctx!.fill()
  }
  return {
    resize(width: number, height: number) {
      canvas.width = width
      canvas.height = height
    },
    draw(time: number, _angle: number, _lane: number, frame?: { runner?: Runner }) {
      const state = frame?.runner
      if (!state) return
      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
      ctx.imageSmoothingEnabled = false
      rect(0,0,W,H,'#311f31')
      rect(0,101,W,135,'#412539')
      for (let i = 0; i < 37; i++) {
        const x = ((19 + i * 67 - state.distance * .7) % W + W) % W
        rect(x, (13 + i*41) % 121, i%5 ? 1 : 2, i%7 ? 1 : 2, i%4 ? '#8e5472' : '#ffc59c')
      }
      ctx.fillStyle = '#f8b779'
      ctx.beginPath()
      ctx.arc(325,57,27,0,Math.PI*2)
      ctx.fill()
      hills(state.distance, .68, 130, '#663749')
      hills(state.distance, 1.75, 149, '#4b2b40')
      rect(0,floor, W,H-floor,'#3a2b35')
      rect(0,floor,W,4,'#d68c64')
      rect(0,floor+4,W,6,'#7c4e4a')
      for (let i = 0; i < 19; i++) {
        const x = i * 24 - state.distance * scale % 24
        rect(x, floor+7, 6, 15,'#714b49')
        rect(x+8,floor+34,12,3,'#543c43')
      }
      for (let i = 0; i < emberRows.length; i++) {
        const x = player + (emberRows[i].depth - state.distance) * scale
        const size = barrierWidth * scale
        const height = barrierHeight * scale
        if (x < -size || x > W + size) continue
        rect(x-size/2,floor-height,size,height,'#b56656')
        rect(x-size/2,floor-height,size,4,'#f6b17e')
        rect(x-2,floor-height+6,4,height-6,'#e69b70')
        if (!state.collected.has(i)) {
          const y = floor - 1.55 * scale + Math.sin(time * 5 + i) * 1.15
          if (coin.naturalWidth) ctx.drawImage(coin,Math.round(x-8),Math.round(y-8),16,16)
          else rect(x-3,y-3,6,6,'#ffcf78')
        }
      }
      rect(player-9,floor-1,18,3,'#291f2c')
      const height = state.y * scale + (state.started && !state.crashed && !state.finished ? Math.abs(Math.sin(time*21)) : 0)
      if (runner.naturalWidth) ctx.drawImage(runner,player-13,Math.round(floor-25-height),26,26)
      else rect(player-7,floor-17-height,14,16,'#a3ddab')
    },
    hit: () => -1,
    dispose() {},
  }
}
