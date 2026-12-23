import { useEffect, useRef } from 'react'
import { type Language, t } from '../i18n'
import { uiText } from '../i18n/ui-text'
import { PLANT_FORMS } from '../rendering/plant-forms'
import { getTierIndex, TIERS, type Tier } from '../ui/ascension'
import { cn } from '../ui/cn'

const PORTRAIT = { width: 120, height: 150 }

function Portrait({ tier, reached }: { tier: Tier; reached: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const density = 2
    canvas.width = PORTRAIT.width * density
    canvas.height = PORTRAIT.height * density
    ctx.setTransform(density, 0, 0, density, 0, 0)
    ctx.translate(PORTRAIT.width / 2, PORTRAIT.height - 10)
    ctx.scale(0.85, 0.85)
    PLANT_FORMS[tier.id](ctx, { time: 0.4, breathe: 0, level: tier.level })
  }, [tier])

  return <canvas ref={canvasRef} className={cn('w-full', !reached && 'opacity-35 brightness-0')} />
}

/** The whole road from seed to divinity; forms not reached yet stay in silhouette. */
export function AscensionPath({ lang, plantLevel }: { lang: Language; plantLevel: number }) {
  const copy = t[lang]
  const current = getTierIndex(plantLevel)
  return (
    <section>
      <h3 className="mb-3 font-display text-xl text-canopy-text">{uiText(copy, 'ascension')}</h3>
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-3">
        {TIERS.map((tier, index) => (
          <li
            key={tier.id}
            aria-current={index === current ? 'step' : undefined}
            className={cn(
              'min-w-0 overflow-hidden rounded-xl border-2 text-center',
              index === current ? 'border-canopy-sap-fill' : 'border-transparent',
            )}
            style={{ backgroundColor: tier.palette.raised, color: tier.palette.text }}
          >
            <Portrait tier={tier} reached={index <= current} />
            <p className="truncate px-0.5 text-[11px] font-semibold sm:text-sm">
              {uiText(copy, tier.id)}
            </p>
            <p className="pb-1.5 text-[11px] tabular-nums sm:text-xs">
              {copy.level} {tier.level}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
