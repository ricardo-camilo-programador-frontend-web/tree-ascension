import { getHaloCount, type TierId } from '../ui/ascension'

export interface PlantPose {
  time: number
  /** Vertical sway in world units */
  breathe: number
  level: number
}

type Ctx = CanvasRenderingContext2D
type DrawForm = (ctx: Ctx, pose: PlantPose) => void

const TAU = Math.PI * 2

function blob(ctx: Ctx, x: number, y: number, rx: number, ry: number, angle = 0): void {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU)
}

function glow(ctx: Ctx, x: number, y: number, radius: number, rgbChannels: string, alpha: number) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, `rgba(${rgbChannels}, ${alpha})`)
  gradient.addColorStop(1, `rgba(${rgbChannels}, 0)`)
  ctx.fillStyle = gradient
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

function eyes(ctx: Ctx, y: number, gap: number, color: string, size = 4): void {
  ctx.fillStyle = color
  for (const side of [-1, 1]) {
    blob(ctx, side * gap, y, size * 0.8, size)
    ctx.fill()
  }
}

/** Closed, serene eyes */
function closedEyes(ctx: Ctx, y: number, gap: number, color: string): void {
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.arc(side * gap, y, 3.6, 0.15 * Math.PI, 0.85 * Math.PI)
    ctx.stroke()
  }
}

function trunk(ctx: Ctx, top: number, fill: string, stroke: string): void {
  ctx.fillStyle = fill
  ctx.strokeStyle = stroke
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-26, 3)
  ctx.lineTo(-13, -12)
  ctx.lineTo(-11, top)
  ctx.lineTo(11, top)
  ctx.lineTo(13, -12)
  ctx.lineTo(26, 3)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

const CROWN: ReadonlyArray<readonly [number, number, number]> = [
  [-31, -62, 19],
  [31, -62, 19],
  [-18, -82, 21],
  [18, -82, 21],
  [0, -95, 20],
  [0, -70, 25],
]

/** One silhouette for every tree form, so each ascension reads as the same being. */
function crown(ctx: Ctx, breathe: number, fill: string, outline: string, light: string): void {
  ctx.fillStyle = outline
  for (const [x, y, r] of CROWN) {
    blob(ctx, x, y - breathe, r + 2.5, r + 2.5)
    ctx.fill()
  }
  ctx.fillStyle = fill
  for (const [x, y, r] of CROWN) {
    blob(ctx, x, y - breathe, r, r)
    ctx.fill()
  }
  ctx.fillStyle = light
  for (const [x, y, r] of CROWN) {
    for (let leaf = 0; leaf < 3; leaf++) {
      blob(ctx, x - r * 0.4 + leaf * r * 0.42, y - breathe - r * 0.38 + leaf * 3, 4.4, 2.2, -0.6)
      ctx.fill()
    }
  }
}

const drawSprout: DrawForm = (ctx, { breathe }) => {
  ctx.strokeStyle = '#2f5a1d'
  ctx.lineWidth = 3
  ctx.fillStyle = '#8ccb4a'
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(0, -36 - breathe)
    ctx.rotate(side * 0.95)
    blob(ctx, 0, -17, 7.5, 17)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
  // Moringa seed, half out of the ground
  ctx.fillStyle = '#a5683c'
  ctx.strokeStyle = '#4a2413'
  blob(ctx, 0, -17 - breathe * 0.5, 20, 23)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#c98b58'
  blob(ctx, -7, -26 - breathe * 0.5, 5, 8, 0.4)
  ctx.fill()
  eyes(ctx, -16 - breathe * 0.5, 7, '#2a120a')
}

const drawBlossom: DrawForm = (ctx, { breathe, time }) => {
  const head = -56 - breathe
  ctx.strokeStyle = '#2f5a1d'
  ctx.lineWidth = 9
  ctx.beginPath()
  ctx.moveTo(0, 2)
  ctx.lineTo(0, head)
  ctx.stroke()
  ctx.strokeStyle = '#7fb347'
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.lineWidth = 3
  ctx.strokeStyle = '#2f5a1d'
  ctx.fillStyle = '#8ccb4a'
  for (const side of [-1, 1]) {
    blob(ctx, side * 17, -17 - breathe * 0.4, 16, 6.5, side * -0.5)
    ctx.fill()
    ctx.stroke()
  }
  ctx.strokeStyle = '#8e3a52'
  ctx.fillStyle = '#ffe3df'
  for (let petal = 0; petal < 7; petal++) {
    ctx.save()
    ctx.translate(0, head)
    ctx.rotate((petal * TAU) / 7 + Math.sin(time * 0.8) * 0.12)
    blob(ctx, 0, -22, 9, 14)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
  ctx.fillStyle = '#ffc64a'
  ctx.strokeStyle = '#9a5a12'
  blob(ctx, 0, head, 14, 14)
  ctx.fill()
  ctx.stroke()
  eyes(ctx, head, 5, '#4a2413', 3.4)
}

const drawTree: DrawForm = (ctx, { breathe }) => {
  trunk(ctx, -56, '#8a5a34', '#3b2212')
  ctx.strokeStyle = '#4d6b22'
  ctx.lineWidth = 5
  // Drumstick pods below the crown
  for (const [x, length] of [
    [-29, 20],
    [27, 24],
  ]) {
    ctx.beginPath()
    ctx.moveTo(x, -48 - breathe)
    ctx.lineTo(x + 1, -48 - breathe + length)
    ctx.stroke()
  }
  crown(ctx, breathe, '#4f9a3b', '#1f4a22', '#8fd05a')
  eyes(ctx, -27, 5.5, '#ffe08a', 3.8)
}

const drawSpirit: DrawForm = (ctx, { breathe, time }) => {
  const hover = 6 + Math.sin(time * 1.6) * 3
  glow(ctx, 0, -62, 105, '120, 240, 235', 0.38)
  ctx.save()
  ctx.translate(0, -hover)
  trunk(ctx, -56, '#4b3fae', '#1a1450')
  ctx.strokeStyle = '#83f2ea'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, -3)
  ctx.lineTo(0, -15)
  ctx.moveTo(-15, -2)
  ctx.lineTo(-7, -13)
  ctx.moveTo(15, -2)
  ctx.lineTo(7, -13)
  ctx.moveTo(0, -36)
  ctx.lineTo(0, -52)
  ctx.stroke()
  crown(ctx, breathe, '#4fb8cf', '#2a2a86', '#d7fffb')
  eyes(ctx, -27, 5.5, '#c9fffa', 3.8)
  // Leaves crystallise and leave the branch
  for (let shard = 0; shard < 6; shard++) {
    const angle = time * 0.6 + (shard * TAU) / 6
    const x = Math.cos(angle) * 58
    const y = -66 + Math.sin(angle) * 18
    ctx.fillStyle = Math.sin(angle) > 0 ? '#e6fffd' : '#a79bff'
    ctx.beginPath()
    ctx.moveTo(x, y - 7)
    ctx.lineTo(x + 3.5, y)
    ctx.lineTo(x, y + 7)
    ctx.lineTo(x - 3.5, y)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

const drawDivine: DrawForm = (ctx, { breathe, time, level }) => {
  const hover = 14 + Math.sin(time * 1.1) * 4
  ctx.save()
  ctx.translate(0, -hover)
  // Light rays turning slowly behind the crown
  ctx.save()
  ctx.translate(0, -76)
  ctx.rotate(time * 0.08)
  const rays = ctx.createRadialGradient(0, 0, 20, 0, 0, 150)
  rays.addColorStop(0, 'rgba(255, 240, 180, 0.75)')
  rays.addColorStop(1, 'rgba(255, 240, 180, 0)')
  ctx.fillStyle = rays
  for (let ray = 0; ray < 12; ray++) {
    ctx.rotate(TAU / 12)
    ctx.beginPath()
    ctx.moveTo(-4, 0)
    ctx.lineTo(-13, -150)
    ctx.lineTo(13, -150)
    ctx.lineTo(4, 0)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
  glow(ctx, 0, -76, 120, '255, 250, 220', 0.95)

  trunk(ctx, -56, '#fff6da', '#c08a24')
  ctx.strokeStyle = '#e3b34d'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, -2)
  ctx.lineTo(0, -16)
  ctx.moveTo(-15, -1)
  ctx.lineTo(-7, -13)
  ctx.moveTo(15, -1)
  ctx.lineTo(7, -13)
  ctx.stroke()
  crown(ctx, breathe, '#ffd766', '#c08a24', '#fffbe6')
  closedEyes(ctx, -28, 5.5, '#7a5000')

  for (let halo = 0; halo < getHaloCount(level); halo++) {
    const tilt = Math.sin(time * 0.9 + halo) * 1.5
    ctx.strokeStyle = halo % 2 === 0 ? '#fffdf0' : '#f3c451'
    ctx.lineWidth = 3.4
    blob(ctx, 0, -128 - halo * 9 - breathe + tilt, 27 + halo * 8, 6.5 + halo * 1.5)
    ctx.stroke()
  }
  ctx.restore()
}

export const PLANT_FORMS: Record<TierId, DrawForm> = {
  sprout: drawSprout,
  blossom: drawBlossom,
  tree: drawTree,
  spirit: drawSpirit,
  divine: drawDivine,
}
