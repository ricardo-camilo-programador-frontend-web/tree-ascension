import { Lock } from 'lucide-react'
import { type ReactNode, useId } from 'react'
import { type Language, t } from '../i18n'
import { cn } from '../ui/cn'
import { formatNumber } from '../utils/number'
import { CostTag } from './CostTag'

export interface AbilityInfo {
  level: number
  cooldown: number
  maxCooldown: number
}

export interface AbilityButtonProps {
  icon: ReactNode
  title: string
  ability: AbilityInfo
  cost: number
  count: number
  energy: number
  canAfford: boolean
  effect: string
  onClick: () => void
  onInfo: () => void
  lang: Language
  /** Set while the ability cannot be bought at any price yet. */
  unavailableReason?: string
}

const POD =
  'M20 8C27 16 32 27 30 37C34 45 33 54 29 60C30 70 26 80 20 90C14 80 10 70 11 60C7 54 6 45 10 37C8 27 13 16 20 8Z'
const POD_TOP = 8
const POD_HEIGHT = 82

/** 0 right after firing, 1 when the ability is ready to fire again. */
export function getRipeness({ level, cooldown, maxCooldown }: AbilityInfo): number {
  if (level <= 0) return 0
  if (maxCooldown <= 0) return 1
  return Math.max(0, Math.min(1, 1 - cooldown / maxCooldown))
}

/** A moringa pod: it ripens with the cooldown; the pod explains, the tag buys. */
export default function AbilityButton({
  icon,
  title,
  ability,
  cost,
  count,
  energy,
  canAfford,
  effect,
  onClick,
  onInfo,
  lang,
  unavailableReason,
}: AbilityButtonProps) {
  const copy = t[lang]
  const clipId = useId()
  const isUnlocked = ability.level > 0
  const ripeness = getRipeness(ability)
  const status = isUnlocked ? `${copy.level} ${ability.level}` : copy.locked

  return (
    <article className="flex min-w-0 flex-col items-center">
      <button
        type="button"
        onClick={onInfo}
        aria-label={`${title} — ${copy.description}`}
        className="pointer-events-auto relative h-20 w-14 rounded-2xl"
      >
        <svg viewBox="0 0 40 92" className="mx-auto h-full" aria-hidden="true">
          <clipPath id={clipId}>
            <rect
              x="0"
              width="40"
              y={POD_TOP + POD_HEIGHT * (1 - ripeness)}
              height={POD_HEIGHT * ripeness}
            />
          </clipPath>
          <path d="M20 0V10" className="stroke-canopy-leaf-btn" strokeWidth="3" />
          <path d={POD} className={isUnlocked ? 'fill-canopy-leaf-btn' : 'fill-canopy-raised'} />
          <path d={POD} className="fill-canopy-sap-fill" clipPath={`url(#${clipId})`} />
          <path
            d={POD}
            fill="none"
            strokeWidth="2"
            className={isUnlocked ? 'stroke-canopy-bg' : 'stroke-canopy-line'}
          />
        </svg>
        <span className="absolute top-1/2 left-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-canopy-bg">
          {unavailableReason ? <Lock className="h-4 w-4 text-canopy-muted" /> : icon}
        </span>
      </button>

      {unavailableReason ? (
        <div className="w-full rounded-2xl bg-canopy-bg/85 px-2 py-1.5 text-center">
          <h3 className="line-clamp-2 text-xs leading-tight font-semibold text-canopy-text">
            {title}
          </h3>
          <p className="mt-0.5 text-[11px] leading-tight text-canopy-muted">{unavailableReason}</p>
        </div>
      ) : (
        <button
          type="button"
          onClick={onClick}
          disabled={!canAfford}
          aria-label={`${isUnlocked ? copy.upgrades : copy.unlock}${count > 1 ? ` x${count}` : ''}: ${title}, ${status}, ${effect}, ${copy.cost} ${formatNumber(cost)}`}
          className={cn(
            'pointer-events-auto flex w-full flex-col gap-1 rounded-2xl bg-canopy-bg/85 p-1.5 text-center transition active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100',
            canAfford && 'hover:bg-canopy-bg',
          )}
        >
          <span className="line-clamp-2 text-xs leading-tight font-semibold text-canopy-text">
            {title}
          </span>
          <span className="text-[11px] leading-none text-canopy-muted">{status}</span>
          <CostTag cost={cost} count={count} energy={energy} canAfford={canAfford} />
        </button>
      )}
    </article>
  )
}
