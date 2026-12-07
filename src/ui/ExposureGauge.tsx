import { useI18n } from '../i18n/language'

export const ExposureGauge = ({ exposure }: { exposure: number }) => {
  const { t } = useI18n()
  const percent = Math.min(100, Math.round(exposure * 100))

  return (
    <div className="exposure" role="meter" aria-label={t.exposure} aria-valuenow={percent}>
      <strong>{t.spotted(percent)}</strong>
      <div className="exposure-bar">
        <div style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
