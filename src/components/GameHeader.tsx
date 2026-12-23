import { Globe, Settings, Trophy, Zap } from 'lucide-react'
import { BOSS_INTERVAL, STAGES_PER_LEVEL } from '../config/constants'
import { type Language, languages, t } from '../i18n'
import { uiText } from '../i18n/ui-text'
import { getTier } from '../ui/ascension'
import { cn } from '../ui/cn'
import { formatNumber } from '../utils/number'
import { GrowthRings } from './GrowthRings'
import { IconButton } from './ui/IconButton'
import { ProgressBar } from './ui/ProgressBar'

function WaveTrail({ wave }: { wave: number }) {
  const position = (Math.max(1, wave) - 1) % BOSS_INTERVAL
  return (
    <span className="flex items-center gap-1" aria-hidden="true">
      {Array.from({ length: BOSS_INTERVAL }, (_, index) => {
        const isBoss = index === BOSS_INTERVAL - 1
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed-length, position is the identity
            key={index}
            className={cn(
              'rounded-full',
              isBoss ? 'h-2.5 w-2.5' : 'h-1.5 w-1.5',
              index > position && (isBoss ? 'border border-canopy-hp' : 'bg-canopy-line/60'),
              index <= position && (isBoss ? 'bg-canopy-hp' : 'bg-canopy-text'),
            )}
          />
        )
      })}
    </span>
  )
}

export function GameHeader({
  lang,
  energy,
  wave,
  isBoss,
  playerHealth,
  maxPlayerHealth,
  plantLevel,
  plantStage,
  evolutionPercent,
  onLanguageChange,
  onOpenSettings,
  onOpenProgress,
}: {
  lang: Language
  energy: number
  wave: number
  isBoss: boolean
  playerHealth: number
  maxPlayerHealth: number
  plantLevel: number
  plantStage: number
  evolutionPercent: number
  onLanguageChange: (lang: Language) => void
  onOpenSettings: () => void
  onOpenProgress: () => void
}) {
  const copy = t[lang]
  const hpPercent = maxPlayerHealth > 0 ? (playerHealth / maxPlayerHealth) * 100 : 0

  return (
    <div className="flex min-w-0 items-center justify-between gap-x-2 lg:gap-x-8">
      <div className="flex items-center gap-1.5">
        <Zap
          className="h-5 w-5 shrink-0 fill-canopy-sap-fill lg:h-6 lg:w-6 text-canopy-sap"
          aria-hidden="true"
        />
        <span className="sr-only">{copy.energy}</span>
        <span className="min-w-[3ch] font-display text-2xl leading-none text-canopy-sap sm:text-3xl lg:text-4xl">
          {formatNumber(energy)}
        </span>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-6 lg:gap-8">
        <button
          type="button"
          onClick={onOpenProgress}
          className="flex items-center gap-1.5 rounded-full text-left leading-tight sm:gap-2"
        >
          <GrowthRings stage={plantStage} progress={evolutionPercent} label={copy.autoEvolution} />
          <span>
            <span className="sr-only">{copy.plantLevel} </span>
            <span className="block text-lg leading-none font-bold tabular-nums text-canopy-leaf">
              {plantLevel}
            </span>
            <span className="hidden text-xs text-canopy-muted min-[380px]:block sm:text-sm">
              {uiText(copy, getTier(plantLevel).id)}
            </span>
            <span className="sr-only">
              {copy.autoEvolution}: {plantStage}/{STAGES_PER_LEVEL}
            </span>
          </span>
        </button>

        <div className="leading-tight whitespace-nowrap">
          <div className={cn('text-xs', isBoss ? 'text-canopy-hp' : 'text-canopy-muted')}>
            <span className="sm:hidden">{copy.wave} </span>
            <span className="hidden sm:inline">{isBoss ? copy.bossWave : copy.wave} </span>
            <span className="text-sm font-bold tabular-nums text-canopy-text">{wave}</span>
          </div>
          <div className="mt-1.5">
            <WaveTrail wave={wave} />
          </div>
        </div>

        <div className="w-[4.25rem] leading-tight sm:w-32">
          <div className="flex items-baseline justify-between text-xs text-canopy-muted">
            HP{' '}
            <span className="text-sm font-bold tabular-nums text-canopy-hp">
              {formatNumber(playerHealth)}
            </span>
          </div>
          <div className="mt-1">
            <ProgressBar value={hpPercent} label="HP" tone="hp" />
          </div>
        </div>
      </div>

      <div className="absolute top-2 right-3 flex items-center gap-1.5 lg:static">
        <IconButton label={copy.progressBtn} onClick={onOpenProgress}>
          <Trophy className="h-4 w-4" />
        </IconButton>
        <IconButton label={copy.options} onClick={onOpenSettings}>
          <Settings className="h-4 w-4" />
        </IconButton>
        <div className="relative h-10 w-10 rounded-xl border border-canopy-line bg-canopy-raised text-canopy-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-canopy-sap hover:border-canopy-leaf hover:text-canopy-text">
          <Globe
            className="pointer-events-none absolute inset-0 m-auto h-4 w-4"
            aria-hidden="true"
          />
          <label className="sr-only" htmlFor="language-select">
            {uiText(copy, 'language')}
          </label>
          <select
            id="language-select"
            value={lang}
            title={uiText(copy, 'language')}
            onChange={event => onLanguageChange(event.target.value as Language)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          >
            {languages.map(language => (
              <option key={language.code} value={language.code}>
                {language.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
