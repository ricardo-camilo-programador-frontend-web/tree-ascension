import { CANVAS_W, PLANT_X, VISIBLE_H } from '../config/constants'

export interface Viewport {
  scale: number
  offsetX: number
  offsetY: number
}

/**
 * Maps world units to CSS pixels, for drawing and for hit-testing alike.
 * The world sits on the bottom-right: spare width becomes garden behind the tree
 * and spare height becomes sky above it, so the scene never letterboxes.
 */
export function getViewport(width: number, height: number): Viewport {
  const scale = Math.max(0.01, Math.min(width / CANVAS_W, height / VISIBLE_H))
  return {
    scale,
    offsetX: width - CANVAS_W * scale,
    offsetY: height - VISIBLE_H * scale,
  }
}

/** Horizontal position of the trunk in CSS pixels; roots and branch grow from here. */
export function getTrunkX(width: number, height: number): number {
  const { scale, offsetX } = getViewport(width, height)
  return offsetX + PLANT_X * scale
}
