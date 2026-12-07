import { useI18n } from '../i18n/language'
import { LanguageSwitch } from './LanguageSwitch'

interface Props {
  daylight: boolean
  revealAll: boolean
  latency: number
  onDaylight: (value: boolean) => void
  onRevealAll: (value: boolean) => void
  onLatency: (value: number) => void
}

export const DebugToolbar = ({ daylight, revealAll, latency, onDaylight, onRevealAll, onLatency }: Props) => {
  const { t } = useI18n()

  return (
  <header className="toolbar">
    <span>{t.debugHelp}</span>
    <label>
      <input type="checkbox" checked={daylight} onChange={(e) => onDaylight(e.target.checked)} />
      {t.daylight}
    </label>
    <label>
      <input type="checkbox" checked={revealAll} onChange={(e) => onRevealAll(e.target.checked)} />
      {t.revealAll}
    </label>
    <label>
      {t.latency(latency)}
      <input type="range" min={0} max={300} step={10} value={latency} onChange={(e) => onLatency(Number(e.target.value))} />
    </label>
    <LanguageSwitch />
  </header>
  )
}
