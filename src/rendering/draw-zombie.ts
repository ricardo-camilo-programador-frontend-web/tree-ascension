import type { Zombie, ZombieType } from '../game'
import { getTier, type TierId } from '../ui/ascension'

type Ctx = CanvasRenderingContext2D

interface Corruption {
  /** 0 = freshly risen, 4 = nothing human left */
  depth: number
  flesh: string
  outline: string
  eye: string
  /** Growths, cracks and thorns */
  blight: string
  /** How much of the kind's own color the rags still show */
  ragAlpha: number
}

/** The plague answers every ascension: as the tree nears light, they near the void. */
const CORRUPTION: Record<TierId, Corruption> = {
  // Buried farmhands, still in their clothes
  sprout: {
    depth: 0,
    flesh: '#9aa57a',
    outline: '#2b2416',
    eye: '#d8402f',
    blight: '#6e5a37',
    ragAlpha: 1,
  },
  // Fungus feeds on the fertile soil, and on them
  blossom: {
    depth: 1,
    flesh: '#a99a86',
    outline: '#33161f',
    eye: '#ff5a48',
    blight: '#e58a6b',
    ragAlpha: 0.95,
  },
  // Dead wood and thorns push through the skin
  tree: {
    depth: 2,
    flesh: '#7c7466',
    outline: '#1d1712',
    eye: '#ff7a2e',
    blight: '#4a3524',
    ragAlpha: 0.8,
  },
  // The body cracks and the rift shines through
  spirit: {
    depth: 3,
    flesh: '#3a2350',
    outline: '#ff6fc0',
    eye: '#ffd0ec',
    blight: '#ff6fc0',
    ragAlpha: 0.6,
  },
  // Holes in the light, crowned by a broken halo
  divine: {
    depth: 4,
    flesh: '#150a1c',
    outline: '#5b1746',
    eye: '#ff3f6e',
    blight: '#a81f63',
    ragAlpha: 0.4,
  },
}

/** Silhouette of each kind, in units of a 40-unit-tall body */
const BUILD: Record<ZombieType, { width: number; lean: number; stride: number }> = {
  basic: { width: 1, lean: -0.08, stride: 5 },
  fast: { width: 0.8, lean: -0.3, stride: 8 },
  tank: { width: 1.3, lean: 0, stride: 3 },
  shield: { width: 1, lean: -0.04, stride: 4 },
  mutant: { width: 1.1, lean: -0.16, stride: 6 },
  boss: { width: 1.2, lean: -0.05, stride: 3 },
}

const TAU = Math.PI * 2
const UNIT = 40

function oval(ctx: Ctx, x: number, y: number, rx: number, ry: number, angle = 0): void {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU)
}

function polygon(ctx: Ctx, points: ReadonlyArray<readonly [number, number]>): void {
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
  ctx.closePath()
}

/** Limb with an outline, drawn as a thick line under a thinner one */
function limb(
  ctx: Ctx,
  points: ReadonlyArray<readonly [number, number]>,
  width: number,
  line: number,
  fill: string,
  outline: string,
): void {
  for (const [color, stroke] of [
    [outline, width + line * 2],
    [fill, width],
  ] as const) {
    ctx.strokeStyle = color
    ctx.lineWidth = stroke
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x, y)
    ctx.stroke()
  }
}

function drawFungus(ctx: Ctx, line: number, look: Corruption): void {
  for (const [x, y, size] of [
    [2, -47, 5],
    [8, -42, 3.6],
    [11, -27, 4.4],
  ]) {
    ctx.fillStyle = '#f0dcc4'
    ctx.fillRect(x - size * 0.25, y, size * 0.5, size)
    ctx.fillStyle = look.blight
    ctx.strokeStyle = look.outline
    ctx.lineWidth = line
    ctx.beginPath()
    ctx.arc(x, y + 0.5, size, Math.PI, 0)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
}

function drawThorns(ctx: Ctx, line: number, look: Corruption): void {
  for (const side of [-1, 1]) {
    limb(
      ctx,
      [
        [-4 + side * 5, -44],
        [-4 + side * 10, -51],
        [-4 + side * 9, -57],
      ],
      2,
      line * 0.6,
      look.blight,
      look.outline,
    )
    limb(
      ctx,
      [
        [-4 + side * 10, -51],
        [-4 + side * 15, -53],
      ],
      1.6,
      line * 0.6,
      look.blight,
      look.outline,
    )
  }
  ctx.fillStyle = look.blight
  for (const y of [-27, -20]) {
    polygon(ctx, [
      [8, y - 3],
      [17, y - 4],
      [9, y + 3],
    ])
    ctx.fill()
  }
}

function drawCracks(ctx: Ctx, line: number, look: Corruption): void {
  ctx.strokeStyle = look.blight
  ctx.lineWidth = line * 0.9
  ctx.beginPath()
  ctx.moveTo(3, -30)
  ctx.lineTo(-1, -24)
  ctx.lineTo(4, -20)
  ctx.lineTo(0, -13)
  ctx.moveTo(1, -46)
  ctx.lineTo(-1, -41)
  ctx.lineTo(3, -37)
  ctx.stroke()
}

/** Wisps trailing behind, away from the tree */
function drawWisps(ctx: Ctx, time: number, seed: number, look: Corruption): void {
  ctx.fillStyle = look.depth === 4 ? look.flesh : look.blight
  for (let i = 0; i < 4; i++) {
    const drift = (time * 0.7 + i * 0.25 + seed) % 1
    ctx.globalAlpha = (1 - drift) * 0.5
    oval(
      ctx,
      8 + drift * 17,
      -14 - i * 9 - drift * 9,
      4.5 * (1 - drift * 0.6),
      3.4 * (1 - drift * 0.6),
    )
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function drawBrokenHalo(ctx: Ctx, line: number, look: Corruption): void {
  ctx.lineWidth = line * 1.5
  for (const [color, from, to, drop] of [
    [look.flesh, 0.1, 1.15, 0],
    [look.blight, 1.3, 1.95, 2.5],
  ] as const) {
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.ellipse(-3, -54 + drop, 12, 3.6, 0.22, from * Math.PI, to * Math.PI)
    ctx.stroke()
  }
}

/** Gear that tells the kinds apart at a glance, whatever the corruption */
function drawGear(ctx: Ctx, type: ZombieType, line: number, look: Corruption, color: string): void {
  ctx.fillStyle = color
  ctx.strokeStyle = look.outline
  ctx.lineWidth = line
  if (type === 'tank') {
    // Stone slabs over head and shoulders
    polygon(ctx, [
      [-15, -41],
      [-12, -49],
      [4, -50],
      [8, -41],
    ])
    ctx.fill()
    ctx.stroke()
    polygon(ctx, [
      [-11, -31],
      [12, -32],
      [14, -23],
      [-12, -23],
    ])
    ctx.fill()
    ctx.stroke()
  } else if (type === 'shield') {
    // A door torn off its hinges
    polygon(ctx, [
      [-25, -40],
      [-17, -42],
      [-16, -3],
      [-24, -1],
    ])
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(-25, -30)
    ctx.lineTo(-17, -31)
    ctx.moveTo(-24, -13)
    ctx.lineTo(-16, -14)
    ctx.stroke()
  } else if (type === 'fast') {
    // Scarf whipping behind the runner
    polygon(ctx, [
      [-6, -31],
      [6, -31],
      [21, -36],
      [17, -30],
      [22, -27],
      [5, -27],
    ])
    ctx.fill()
    ctx.stroke()
  }
}

function drawBossCrown(ctx: Ctx, line: number, look: Corruption, color: string): void {
  ctx.fillStyle = color
  ctx.strokeStyle = look.outline
  ctx.lineWidth = line
  polygon(ctx, [
    [-14, -43],
    [-16, -53],
    [-10, -48],
    [-5, -57],
    [0, -48],
    [7, -53],
    [6, -43],
  ])
  ctx.fill()
  ctx.stroke()
}

export function drawZombie(ctx: Ctx, z: Zombie, time: number, plantLevel: number): void {
  const isHit = z.hitTimer !== undefined && z.hitTimer > 0
  const base = CORRUPTION[getTier(plantLevel).id]
  const look = isHit ? { ...base, flesh: '#ffffff', blight: '#ffffff' } : base
  const color = isHit ? '#ffffff' : z.color
  const build = BUILD[z.type]
  const isBoss = z.type === 'boss'
  const scale = z.size / UNIT
  // Outlines stay close to constant while bodies range from 30 to 120 units
  const line = 1.8 / Math.sqrt(scale)
  // Steps follow distance walked, so slowed enemies visibly drag their feet
  const step = Math.sin(z.x * (isBoss ? 0.1 : 0.22) + z.wobbleOffset)
  const sway = Math.sin(time * 2.4 + z.wobbleOffset)

  ctx.save()
  ctx.translate(z.x, z.y)

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'
  oval(ctx, 0, 7, z.size * 0.55 * build.width, z.size * 0.12)
  ctx.fill()

  if (isBoss) {
    const radius = z.size * 1.05
    const aura = ctx.createRadialGradient(0, -z.size * 0.6, 0, 0, -z.size * 0.6, radius)
    aura.addColorStop(0, `rgba(190, 40, 90, ${0.45 + sway * 0.1})`)
    aura.addColorStop(1, 'rgba(190, 40, 90, 0)')
    ctx.fillStyle = aura
    ctx.fillRect(-radius, -z.size * 0.6 - radius, radius * 2, radius * 2)
  }

  ctx.save()
  ctx.translate(0, 6)
  ctx.scale(scale, scale)
  if (isHit) ctx.scale(1.08, 0.93)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  if (look.depth >= 3) drawWisps(ctx, time, z.wobbleOffset, look)

  // Legs
  const swing = step * build.stride
  limb(
    ctx,
    [
      [3, -13],
      [3 - swing * 0.4, -6],
      [2 - swing, 0],
    ],
    5,
    line,
    look.flesh,
    look.outline,
  )
  limb(
    ctx,
    [
      [-3, -13],
      [-3 + swing * 0.4, -6],
      [-4 + swing, 0],
    ],
    5,
    line,
    look.flesh,
    look.outline,
  )

  ctx.rotate(build.lean)
  ctx.translate(0, Math.abs(step) * -1.2)

  // Far arm
  limb(
    ctx,
    [
      [-2, -27],
      [-12, -27 + sway],
      [-19, -25 - sway * 2],
    ],
    4,
    line,
    look.flesh,
    look.outline,
  )
  if (z.type === 'mutant') {
    limb(
      ctx,
      [
        [8, -28],
        [17, -36 + sway],
        [13, -44 + sway * 2],
      ],
      4,
      line,
      look.flesh,
      look.outline,
    )
    ctx.fillStyle = color
    ctx.strokeStyle = look.outline
    ctx.lineWidth = line
    oval(ctx, 9, -29, 8, 7)
    ctx.fill()
    ctx.stroke()
  }

  // Torso, with rags in the color of its kind
  const w = build.width
  const torso = [
    [-8 * w, -31],
    [8 * w, -31],
    [10 * w, -11],
    [5 * w, -13],
    [1, -9],
    [-4 * w, -13],
    [-9 * w, -10],
  ] as const
  polygon(ctx, torso)
  ctx.fillStyle = look.flesh
  ctx.fill()
  ctx.globalAlpha = look.ragAlpha
  ctx.fillStyle = color
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.strokeStyle = look.outline
  ctx.lineWidth = line
  ctx.stroke()

  // Head
  ctx.fillStyle = look.flesh
  oval(ctx, -4, -38, 10, 9.5)
  ctx.fill()
  ctx.stroke()
  // Slack jaw
  ctx.fillStyle = look.outline
  oval(ctx, -8, -32.5, 4, 2 + Math.abs(sway) * 0.8)
  ctx.fill()

  if (look.depth === 1) drawFungus(ctx, line, look)
  if (look.depth === 2) drawThorns(ctx, line, look)
  if (look.depth >= 3) drawCracks(ctx, line, look)
  drawGear(ctx, z.type, line, look, color)
  if (isBoss) drawBossCrown(ctx, line, look, color)
  else if (look.depth === 4) drawBrokenHalo(ctx, line, look)

  // Eyes multiply with the corruption
  ctx.fillStyle = look.eye
  const eyes = [
    [-10, -39, 2.4],
    [-3, -38.5, 1.8],
    [-6.5, -43, 1.3],
    [1, -42, 1.2],
  ] as const
  for (const [x, y, r] of eyes.slice(0, look.depth === 4 ? 4 : 2)) {
    oval(ctx, x, y, r, r)
    ctx.fill()
  }

  // Near arm, reaching for the tree
  limb(
    ctx,
    [
      [2, -26],
      [-9, -23 - sway],
      [-18, -21 + sway * 2],
    ],
    4.4,
    line,
    look.flesh,
    look.outline,
  )
  ctx.restore()

  // Health bar, clear of crowns and thorns
  const hpPercent = Math.max(0, Math.min(1, z.hp / z.maxHp))
  const barWidth = z.size * 1.2
  const barY = -z.size * 1.52 - 4
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)'
  ctx.fillRect(-barWidth / 2 - 1, barY - 1, barWidth + 2, 6)
  ctx.fillStyle = hpPercent > 0.5 ? '#22c55e' : hpPercent > 0.2 ? '#eab308' : '#ef4444'
  ctx.fillRect(-barWidth / 2, barY, barWidth * hpPercent, 4)

  ctx.restore()
}
