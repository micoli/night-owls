import { useI18n } from '../i18n/language'

const LOW_LEVEL = 0.25
const MEDIUM_LEVEL = 0.5
const BARS = 5

const tone = (level: number) => {
  if (level < LOW_LEVEL) return 'low'
  if (level < MEDIUM_LEVEL) return 'medium'
  return 'full'
}

export const BatteryGauge = ({ level }: { level: number }) => {
  const { t } = useI18n()
  const percent = Math.ceil(level * 100)
  const litBars = Math.ceil(level * BARS)

  return (
    <div
      className={`battery ${tone(level)}`}
      role="meter"
      aria-label={t.battery}
      aria-valuenow={percent}
    >
      <div className="battery-body">
        {Array.from({ length: BARS }, (_, index) => (
          <div key={index} className={index < litBars ? 'battery-bar lit' : 'battery-bar'} />
        ))}
      </div>
      <span>{percent} %</span>
    </div>
  )
}
