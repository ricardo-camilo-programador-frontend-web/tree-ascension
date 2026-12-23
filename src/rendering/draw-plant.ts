import { CANVAS_H, GROUND_HEIGHT, PLANT_X } from '../config/constants'
import type { GameState } from '../game'
import { getTier } from '../ui/ascension'
import { PLANT_FORMS } from './plant-forms'

export function drawPlant(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  internalH: number = CANVAS_H,
): void {
  const { level, stage } = state.plant
  const y = internalH - GROUND_HEIGHT
  const time = state.timers.gameTime
  const breathe = Math.sin(time * 3) * (1 + stage * 0.3)
  // Grows gently inside a form; the leap belongs to the ascension itself
  const size = Math.min(1.3, 1 + (level - 1) * 0.012) * (1 + (stage - 1) * 0.04)

  ctx.save()
  ctx.translate(PLANT_X, y)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)'
  ctx.beginPath()
  ctx.ellipse(0, 6, 40 * size, 8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.scale(size, size)
  PLANT_FORMS[getTier(level).id](ctx, { time, breathe, level })
  ctx.restore()

  // HP Bar
  const hpPercent = Math.max(0, Math.min(1, state.playerHealth / state.maxPlayerHealth))
  const barX = PLANT_X - 40
  ctx.fillStyle = '#ef4444'
  ctx.fillRect(barX, y + 20, 80, 8)
  ctx.fillStyle = '#22c55e'
  ctx.fillRect(barX, y + 20, 80 * hpPercent, 8)
  ctx.strokeStyle = '#000'
  ctx.lineWidth = 2
  ctx.strokeRect(barX, y + 20, 80, 8)
}
