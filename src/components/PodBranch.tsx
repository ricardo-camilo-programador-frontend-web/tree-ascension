import type { ReactNode } from 'react'
import { type Language, t } from '../i18n'
import AbilityButton, { type AbilityInfo, type AbilityUnlock } from './AbilityButton'
import type { ShopEntry } from './RootSystem'

export interface AbilityEntry extends ShopEntry {
  ability: AbilityInfo
  unlock?: AbilityUnlock
}

const LEAFLETS = Array.from({ length: 26 }, (_, index) => ({
  x: 8 + index * 15.2,
  side: index % 2 === 0 ? -1 : 1,
}))

function Branch(): ReactNode {
  return (
    <svg
      viewBox="0 0 400 34"
      preserveAspectRatio="none"
      className="absolute inset-x-0 top-0 h-4 w-full"
      aria-hidden="true"
    >
      {LEAFLETS.map(({ x, side }) => (
        <ellipse
          key={x}
          cx={x}
          cy={9 + side * 6}
          rx="7"
          ry="4.5"
          transform={`rotate(${side * 32} ${x} ${9 + side * 6})`}
          className="fill-canopy-foliage"
        />
      ))}
      <path
        d="M0 6C70 14 130 4 200 9S330 13 396 8"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        className="stroke-canopy-bark"
      />
    </svg>
  )
}

/** Abilities hang from the moringa's branch, over the garden side of the field. */
export function PodBranch({
  lang,
  energy,
  entries,
}: {
  lang: Language
  energy: number
  entries: AbilityEntry[]
}) {
  return (
    <section className="pointer-events-none absolute inset-x-0 top-0 sm:right-auto sm:w-[27rem] xl:w-[36rem]">
      <h2 className="sr-only">{t[lang].abilities}</h2>
      <Branch />
      <div className="relative grid grid-cols-4 gap-1.5 px-1.5 pt-1 sm:gap-2 sm:px-3">
        {entries.map(entry => (
          <AbilityButton
            key={entry.id}
            icon={entry.icon}
            title={entry.title}
            ability={entry.ability}
            cost={entry.cost}
            count={entry.count}
            energy={energy}
            canAfford={entry.canAfford}
            effect={entry.effect}
            onClick={entry.onBuy}
            onInfo={entry.onInfo}
            lang={lang}
            unlock={entry.unlock}
          />
        ))}
      </div>
    </section>
  )
}
