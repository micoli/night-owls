import { useI18n } from '../i18n/language'
import type { Messages } from '../i18n/fr'
import type { GameMode, Role, RosterEntry, Snapshot } from '../shared/types'
import { ModeSwitch } from './ModeSwitch'

const describe = ({ role, escaped, sittingOut, jailed }: RosterEntry, t: Messages) => {
  if (sittingOut) return t.spectator
  if (escaped) return t.escaped
  if (jailed) return t.jailed
  return t[role]
}

interface Props {
  snapshot: Snapshot
  winner: Role
  onRestart: () => void
  onMode: (mode: GameMode) => void
}

export const ResultScreen = ({ snapshot, winner, onRestart, onMode }: Props) => {
  const { t } = useI18n()
  const self = snapshot.roster.find((p) => p.id === snapshot.selfId)
  const hasWon = !self?.sittingOut && self?.role === winner

  return (
    <div className="result-overlay">
      <div className={hasWon ? 'result-card won' : 'result-card lost'} role="status">
        <h2>{self?.sittingOut ? t.roundOver : hasWon ? t.victory : t.defeat}</h2>
        <p>{winner === 'seeker' ? t.seekersWin : t.hidersWin}</p>
        <ul>
          {[...snapshot.roster].sort((a, b) => b.score - a.score).map((player) => (
            <li key={player.id} className={player.id === snapshot.selfId ? 'me' : undefined}>
              <span>{player.name}</span>
              <span>{describe(player, t)}</span>
              <strong>{t.points(player.score)}</strong>
            </li>
          ))}
        </ul>
        <ModeSwitch mode={snapshot.mode} onChange={onMode} />
        <button className="start-button" onClick={onRestart}>
          ▶ {t.playAgain}
        </button>
      </div>
    </div>
  )
}
