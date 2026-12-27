import { Lock } from 'lucide-react'
import { type ReactNode, useId } from 'react'
import { type Language, t } from '../i18n'
import { formatNumber } from '../utils/number'
import { CostTag } from './CostTag'

export interface AbilityInfo {
  level: number
  cooldown: number
  maxCooldown: number
}

export interface AbilityUnlock {
  /** Plant level that makes it available */
  level: number
  reason: string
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
  unlock?: AbilityUnlock
}

const POD =
  'M14 5C20 10 22 16 20 21C24 25 23 31 20 34C21 39 18 44 14 48C10 44 7 39 8 34C5 31 4 25 8 21C6 16 8 10 14 5Z'
const POD_TOP = 5
const POD_HEIGHT = 43

/** 0 right after firing, 1 when the ability is ready to fire again. */
export function getRipeness({ level, cooldown, maxCooldown }: AbilityInfo): number {
  if (level <= 0) return 0
  if (maxCooldown <= 0) return 1
  return Math.max(0, Math.min(1, 1 - cooldown / maxCooldown))
}

/** A moringa pod: it ripens with the cooldown; the pod explains, the tag buys. Kept to one
 * thin row, because the sky below it belongs to the suns the player has to click. */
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
  unlock,
}: AbilityButtonProps) {
  const copy = t[lang]
  const clipId = useId()
  const isUnlocked = ability.level > 0
  const ripeness = getRipeness(ability)
  const status = isUnlocked ? `${copy.level} ${ability.level}` : copy.locked

  return (
    <article className="flex h-12 min-w-0 items-stretch overflow-hidden rounded-b-2xl bg-canopy-bg/80 pointer-events-auto">
      <button
        type="button"
        onClick={onInfo}
        aria-label={`${title} — ${copy.description}`}
        title={title}
        className="relative w-8 shrink-0 rounded-b-2xl -outline-offset-2 hover:brightness-125 sm:w-9"
      >
        <svg viewBox="0 0 28 50" className="mx-auto h-full" aria-hidden="true">
          <clipPath id={clipId}>
            <rect
              x="0"
              width="28"
              y={POD_TOP + POD_HEIGHT * (1 - ripeness)}
              height={POD_HEIGHT * ripeness}
            />
          </clipPath>
          <path d="M14 0V7" className="stroke-canopy-leaf-btn" strokeWidth="3" />
          <path d={POD} className={isUnlocked ? 'fill-canopy-leaf-btn' : 'fill-canopy-raised'} />
          <path d={POD} className="fill-canopy-sap-fill" clipPath={`url(#${clipId})`} />
          <path
            d={POD}
            fill="none"
            strokeWidth="1.5"
            className={isUnlocked ? 'stroke-canopy-bg' : 'stroke-canopy-line'}
          />
        </svg>
        <span className="absolute top-1/2 left-1/2 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-canopy-bg">
          {unlock ? <Lock className="h-3.5 w-3.5 text-canopy-muted" /> : icon}
        </span>
      </button>

      {unlock ? (
        <p className="flex min-w-0 flex-1 flex-col justify-center pr-1.5 text-xs leading-tight text-canopy-muted">
          <span className="hidden truncate font-semibold text-canopy-text xl:block">{title}</span>
          <span aria-hidden="true">
            {copy.level} {unlock.level}
          </span>
          <span className="sr-only">{unlock.reason}</span>
        </p>
      ) : (
        <button
          type="button"
          onClick={onClick}
          disabled={!canAfford}
          aria-label={`${copy.level} ${ability.level} ${title}${count > 1 ? ` x${count}` : ''}, ${isUnlocked ? copy.upgrades : copy.unlock}, ${status}, ${effect}, ${copy.cost} ${formatNumber(cost)}`}
          className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 rounded-b-2xl pr-1 text-left -outline-offset-2 transition sm:pr-1.5 active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100"
        >
          <span className="flex w-full items-baseline justify-between gap-1 text-[11px] leading-tight">
            <span className="hidden truncate font-semibold text-canopy-text xl:block">{title}</span>
            <span className="truncate text-canopy-muted">
              <span className="xl:hidden">{copy.level} </span>
              {ability.level}
            </span>
          </span>
          <CostTag cost={cost} count={count} energy={energy} canAfford={canAfford} compact />
        </button>
      )}
    </article>
  )
}
