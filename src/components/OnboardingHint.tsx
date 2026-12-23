import { type Language, t } from '../i18n'
import { uiText } from '../i18n/ui-text'
import { Button } from './ui/Button'

const STORAGE_KEY = 'idleTD_onboarding_v1'

export function hasSeenOnboarding(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return true
  }
}

export function dismissOnboarding(): void {
  try {
    localStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // Private mode can reject storage; the hint just returns next visit.
  }
}

export function OnboardingHint({ lang, onDismiss }: { lang: Language; onDismiss: () => void }) {
  const copy = t[lang]
  return (
    <div className="absolute inset-x-3 top-48 z-20 flex items-center gap-3 rounded-2xl bg-canopy-panel/95 p-2.5 lg:top-4 lg:right-4 lg:left-auto lg:w-96">
      <p className="text-xs leading-snug text-canopy-text">{uiText(copy, 'onboarding')}</p>
      <Button variant="sap" className="shrink-0" onClick={onDismiss}>
        {uiText(copy, 'gotIt')}
      </Button>
    </div>
  )
}
