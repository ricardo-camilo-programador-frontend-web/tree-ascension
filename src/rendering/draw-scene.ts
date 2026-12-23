import { BOSS_INTERVAL, CANVAS_W, GROUND_Y } from '../config/constants'
import type { GameState } from '../game'
import { getTier } from '../ui/ascension'
import { getSky, mixRgb, rgb } from './sky'
import type { Viewport } from './viewport'

const SURFACE_Y = GROUND_Y - 16
const FAR_HILL = [24, 40, 44] as const
const NEAR_HILL = [22, 34, 24] as const

function drawHills(
  ctx: CanvasRenderingContext2D,
  width: number,
  surface: number,
  height: number,
  seed: number,
  color: string,
): void {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, surface)
  for (let x = 0; x <= width + 16; x += 16) {
    const wave = Math.sin(x * 0.0045 + seed) * 0.5 + Math.sin(x * 0.011 + seed * 2.3) * 0.22
    ctx.lineTo(x, surface - height * (0.55 + wave * 0.6))
  }
  ctx.lineTo(width + 16, surface)
  ctx.closePath()
  ctx.fill()
}

/** Curtains of light over the spirit form's sky */
function drawAurora(
  ctx: CanvasRenderingContext2D,
  width: number,
  surface: number,
  time: number,
): void {
  const step = 14
  for (let band = 0; band < 2; band++) {
    const gradient = ctx.createLinearGradient(0, surface * 0.1, 0, surface * 0.75)
    const channels = band === 0 ? '131, 242, 234' : '190, 150, 255'
    gradient.addColorStop(0, `rgba(${channels}, 0)`)
    gradient.addColorStop(0.6, `rgba(${channels}, 0.3)`)
    gradient.addColorStop(1, `rgba(${channels}, 0)`)
    ctx.fillStyle = gradient
    ctx.beginPath()
    for (let x = 0; x <= width + step; x += step) {
      ctx.lineTo(x, surface * (0.22 + band * 0.1 + Math.sin(x * 0.006 + time * 0.2 + band) * 0.09))
    }
    for (let x = width + step; x >= 0; x -= step) {
      ctx.lineTo(x, surface * (0.58 + band * 0.08 + Math.sin(x * 0.008 - time * 0.15) * 0.08))
    }
    ctx.closePath()
    ctx.fill()
  }
}

/** Sea of clouds that replaces the hills once the tree is divine */
function drawClouds(
  ctx: CanvasRenderingContext2D,
  width: number,
  surface: number,
  size: number,
  seed: number,
  drift: number,
  color: string,
): void {
  const gap = size * 1.1
  const shift = drift % gap
  const cell = Math.floor(drift / gap)
  ctx.fillStyle = color
  ctx.beginPath()
  for (let i = -1; i * gap - shift <= width + size; i++) {
    const x = i * gap - shift
    const radius = size * (0.75 + Math.sin((i + cell) * 2.1 + seed) * 0.35)
    ctx.moveTo(x + radius, surface)
    ctx.arc(x, surface, radius, 0, Math.PI * 2)
  }
  ctx.fill()
}

/** Backdrop in CSS pixels, so it always fills the canvas whatever its shape. */
export function drawScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  viewport: Viewport,
): void {
  const { scale, offsetX, offsetY } = viewport
  const surface = offsetY + SURFACE_Y * scale
  const { waveState, upgrades, timers } = state
  const tier = getTier(state.plant.level)
  const sky = getSky(state.wave, waveState.killed / Math.max(1, waveState.totalToSpawn), tier.id)

  const skyGradient = ctx.createLinearGradient(0, 0, 0, surface)
  skyGradient.addColorStop(0, rgb(sky.top))
  skyGradient.addColorStop(1, rgb(sky.horizon))
  ctx.fillStyle = skyGradient
  ctx.fillRect(0, 0, width, surface + 1)

  if (sky.stars > 0) {
    ctx.fillStyle = '#fff6e0'
    for (let i = 0; i < 60; i++) {
      const x = (Math.sin(i * 123.45) * 0.5 + 0.5) * width
      const y = (Math.cos(i * 678.9) * 0.5 + 0.5) * surface * 0.8
      ctx.globalAlpha = sky.stars * (0.55 + Math.sin(timers.gameTime + i) * 0.35)
      ctx.fillRect(x, y, 2, 2)
    }
    ctx.globalAlpha = 1
  }

  // Sun, moon, or the eclipse that announces the boss
  const discX = offsetX + CANVAS_W * 0.56 * scale
  const discY = surface * (1 - 0.2 - sky.discHeight * 0.55)
  const discR = Math.max(16, 38 * scale)
  if (state.wave % BOSS_INTERVAL === 0) {
    ctx.strokeStyle = '#ffb46b'
    ctx.lineWidth = Math.max(2, 5 * scale)
    ctx.beginPath()
    ctx.arc(discX, discY, discR + 2, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.fillStyle = rgb(sky.disc)
  ctx.beginPath()
  ctx.arc(discX, discY, discR, 0, Math.PI * 2)
  ctx.fill()

  if (tier.id === 'spirit') drawAurora(ctx, width, surface, timers.gameTime)
  if (tier.id === 'divine') {
    drawClouds(
      ctx,
      width,
      surface,
      78 * scale,
      0.6,
      timers.gameTime * 3,
      'rgba(255, 255, 255, 0.45)',
    )
    drawClouds(ctx, width, surface, 46 * scale, 2.9, timers.gameTime * 6, tier.ground[0])
  } else {
    drawHills(ctx, width, surface, 130 * scale, 1.4, rgb(mixRgb(sky.horizon, FAR_HILL, 0.45)))
    drawHills(ctx, width, surface, 70 * scale, 4.1, rgb(mixRgb(sky.horizon, NEAR_HILL, 0.75)))
  }

  // Ground of the current form; ends on the soil panel's own color so the two read as one mass
  const soil = ctx.createLinearGradient(0, surface, 0, height)
  soil.addColorStop(0, tier.ground[0])
  soil.addColorStop(0.45, tier.ground[1])
  soil.addColorStop(1, tier.palette.panel)
  ctx.fillStyle = soil
  ctx.fillRect(0, surface, width, height - surface)

  // Grass thickens as Sharp Grass levels up
  const isToxic = upgrades.grassEvolutions.includes('poison_grass')
  ctx.strokeStyle = isToxic ? '#b06ad9' : tier.grass
  ctx.lineWidth = Math.max(1.5, 3 * scale)
  const spacing = Math.max(5, (upgrades.grassLevel > 0 ? 12 : 34) * scale)
  const blade = (upgrades.grassLevel > 0 ? 12 + Math.min(10, upgrades.grassLevel * 0.4) : 7) * scale
  ctx.beginPath()
  for (let x = 0, i = 0; x < width; x += spacing, i++) {
    const lean =
      Math.sin(i * 2.7) * blade * 0.45 + Math.sin(timers.gameTime * 1.5 + i * 0.4) * scale
    ctx.moveTo(x, surface + 1)
    ctx.lineTo(x + lean, surface - blade * (0.7 + Math.sin(i * 5.1) * 0.3))
  }
  ctx.stroke()
}
