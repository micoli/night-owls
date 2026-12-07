import { useI18n } from '../i18n/language'

const MIN_PLAYERS = 2

export const StartButton = ({ players, onStart }: { players: number; onStart: () => void }) => {
  const { t } = useI18n()
  const isWaiting = players < MIN_PLAYERS

  return (
    <div className="start-overlay">
      <button className="start-button" disabled={isWaiting} onClick={onStart}>
        ▶ {t.startRound}
      </button>
      {isWaiting && <span>{t.waitingSecondPlayer}</span>}
    </div>
  )
}
