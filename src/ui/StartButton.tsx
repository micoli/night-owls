import { useI18n } from '../i18n/language'
import { InviteButton } from './InviteButton'

const MIN_PLAYERS = 2

interface Props {
  players: number
  shareCode?: string
  onStart: () => void
}

export const StartButton = ({ players, shareCode, onStart }: Props) => {
  const { t } = useI18n()
  const isWaiting = players < MIN_PLAYERS

  return (
    <div className="start-overlay">
      <button className="start-button" disabled={isWaiting} onClick={onStart}>
        ▶ {t.startRound}
      </button>
      {isWaiting && <span>{t.waitingSecondPlayer}</span>}
      {shareCode && (
        <InviteButton code={shareCode} className="share-button">
          {t.share}
        </InviteButton>
      )}
    </div>
  )
}
