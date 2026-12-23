import { CANVAS_H, CANVAS_W } from '../config/constants'
import type { GameState } from '../game'
import { getTier } from '../ui/ascension'
import { drawCoins } from './draw-coins'
import { drawFloatingTexts, drawParticles, drawPortal, drawSunBursts } from './draw-fx'
import { drawPlant } from './draw-plant'
import { drawProjectiles } from './draw-projectiles'
import { drawScene } from './draw-scene'
import { drawSuns } from './draw-sun'
import { drawZombie } from './draw-zombie'
import { getViewport } from './viewport'

export function drawGame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
): void {
  const viewport = getViewport(width, height)

  ctx.clearRect(0, 0, width, height)
  drawScene(ctx, width, height, state, viewport)

  ctx.save()
  ctx.translate(viewport.offsetX, viewport.offsetY)
  ctx.scale(viewport.scale, viewport.scale)

  // Draw Plant
  drawPlant(ctx, state, CANVAS_H)

  // Draw Zombies
  for (const z of state.zombies) {
    drawZombie(ctx, z, state.timers.gameTime, state.plant.level)
  }

  // Draw Suns
  drawSuns(ctx, state.suns, state.timers.gameTime)

  // Draw SunBursts
  drawSunBursts(ctx, state.sunBursts)

  // Draw Portal
  drawPortal(ctx, state, CANVAS_W, CANVAS_H)

  // Draw Coins
  drawCoins(ctx, state.coins)

  // Draw Projectiles
  drawProjectiles(ctx, state.projectiles, getTier(state.plant.level).palette.sapFill)

  // Draw Particles
  drawParticles(ctx, state.particles, state.settings.lowPerformance)

  // Draw Floating Texts
  drawFloatingTexts(ctx, state.floatingTexts, state.settings.lowPerformance)

  ctx.restore()
}
