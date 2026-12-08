import { useI18n } from '../i18n/language'
import type { GameMode } from '../shared/types'

interface Props {
  secondsLeft: number
  accepted: boolean
  mode: GameMode
  onAccept: () => void
}

export const ReadyCheck = ({ secondsLeft, accepted, mode, onAccept }: Props) => {
  const { t } = useI18n()

  return (
    <div className="result-overlay">
      <div className="result-card won" role="alertdialog" aria-label={t.newRound}>
        <strong>{t.modes[mode].name}</strong>
        <p>{t.nextRound(Math.max(0, Math.ceil(secondsLeft)))}</p>
        {accepted ? (
          <small>{t.waitingOthers}</small>
        ) : (
          <button className="start-button" onClick={onAccept}>
            ✓ {t.accept}
          </button>
        )}
      </div>
    </div>
  )
}
