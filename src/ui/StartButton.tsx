import { useI18n } from '../i18n/language'
import type { GameMode } from '../shared/types'
import { InviteButton } from './InviteButton'
import { ModeSwitch } from './ModeSwitch'

const MIN_PLAYERS = 2

interface Props {
  players: number
  shareCode?: string
  onStart: () => void
  mode: GameMode
  onMode: (mode: GameMode) => void
}

export const StartButton = ({ players, shareCode, onStart, mode, onMode }: Props) => {
  const { t } = useI18n()
  const isWaiting = players < MIN_PLAYERS

  return (
    <div className="start-overlay">
      <ModeSwitch mode={mode} onChange={onMode} />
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
