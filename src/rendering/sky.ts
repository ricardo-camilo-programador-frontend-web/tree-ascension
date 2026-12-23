import { BOSS_INTERVAL } from '../config/constants'
import type { TierId } from '../ui/ascension'

type Rgb = readonly [number, number, number]

export interface SkyPhase {
  top: Rgb
  horizon: Rgb
  disc: Rgb
  /** 0 = on the horizon, 1 = high in the sky */
  discHeight: number
  /** Opacity of the stars */
  stars: number
}

/** One day per boss cycle: dawn, morning, dusk, night, and the boss eclipse. */
const PHASES: readonly SkyPhase[] = [
  {
    top: [44, 82, 110],
    horizon: [240, 170, 120],
    disc: [255, 224, 160],
    discHeight: 0.25,
    stars: 0,
  },
  {
    top: [38, 116, 134],
    horizon: [176, 214, 178],
    disc: [255, 240, 196],
    discHeight: 0.8,
    stars: 0,
  },
  {
    top: [70, 48, 98],
    horizon: [232, 124, 84],
    disc: [255, 176, 96],
    discHeight: 0.2,
    stars: 0.15,
  },
  {
    top: [16, 26, 54],
    horizon: [58, 92, 118],
    disc: [226, 236, 240],
    discHeight: 0.75,
    stars: 0.8,
  },
  { top: [38, 8, 20], horizon: [166, 48, 30], disc: [18, 4, 8], discHeight: 0.6, stars: 0.4 },
]

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount

export function mixRgb(from: Rgb, to: Rgb, amount: number): Rgb {
  return [lerp(from[0], to[0], amount), lerp(from[1], to[1], amount), lerp(from[2], to[2], amount)]
}

export function rgb(color: Rgb): string {
  return `rgb(${Math.round(color[0])} ${Math.round(color[1])} ${Math.round(color[2])})`
}

function getEarthlySky(wave: number, progress: number): SkyPhase {
  const index = (Math.max(1, Math.floor(wave)) - 1) % BOSS_INTERVAL
  const current = PHASES[index]
  // The eclipse holds until the boss falls.
  if (index === BOSS_INTERVAL - 1) return current

  const next = PHASES[index + 1]
  // Hold the phase, then turn during the second half. The eclipse itself never bleeds into night.
  const amount = index + 1 === BOSS_INTERVAL - 1 ? 0 : Math.max(0, Math.min(1, progress) * 2 - 1)
  return {
    top: mixRgb(current.top, next.top, amount),
    horizon: mixRgb(current.horizon, next.horizon, amount),
    disc: mixRgb(current.disc, next.disc, amount),
    discHeight: lerp(current.discHeight, next.discHeight, amount),
    stars: lerp(current.stars, next.stars, amount),
  }
}

/** The last forms pull every hour toward their own light; the day still shows through. */
const TIER_TINT: Partial<
  Record<TierId, { top: Rgb; horizon: Rgb; amount: number; minStars: number }>
> = {
  spirit: { top: [22, 16, 74], horizon: [104, 82, 190], amount: 0.7, minStars: 0.7 },
  divine: { top: [104, 138, 230], horizon: [255, 220, 214], amount: 0.8, minStars: 0.35 },
}

/** Sky for a wave; `progress` (0–1) eases it toward the next wave's sky. */
export function getSky(wave: number, progress: number, tier: TierId = 'sprout'): SkyPhase {
  const sky = getEarthlySky(wave, progress)
  const tint = TIER_TINT[tier]
  if (!tint) return sky
  return {
    ...sky,
    top: mixRgb(sky.top, tint.top, tint.amount),
    horizon: mixRgb(sky.horizon, tint.horizon, tint.amount),
    stars: Math.max(sky.stars, tint.minStars),
  }
}
