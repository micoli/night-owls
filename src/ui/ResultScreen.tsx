import { useI18n } from '../i18n/language'
import type { Messages } from '../i18n/fr'
import type { GameMode, RosterEntry, Snapshot, Winner } from '../shared/types'
import { ModeSwitch } from './ModeSwitch'

const describe = ({ role, escaped, sittingOut, jailed }: RosterEntry, t: Messages) => {
  if (sittingOut) return t.spectator
  if (escaped) return t.escaped
  if (jailed) return t.jailed
  return t[role]
}

interface Props {
  snapshot: Snapshot
  winner: Winner
  onRestart: () => void
  onMode: (mode: GameMode) => void
}

export const ResultScreen = ({ snapshot, winner, onRestart, onMode }: Props) => {
  const { t } = useI18n()
  const self = snapshot.roster.find((p) => p.id === snapshot.selfId)
  const isRanked = winner === 'everyone'
  const best = Math.max(...snapshot.roster.map((p) => p.roundScore))
  const isChampion = (player: RosterEntry) => best > 0 && player.roundScore === best
  const hasWon = !!self && !self.sittingOut && (isRanked ? isChampion(self) : self.role === winner)
  const champions = snapshot.roster.filter(isChampion).map((p) => p.name)
  const outcome = () => {
    if (winner === 'seeker') return t.seekersWin
    if (winner === 'hider') return t.hidersWin
    return champions.length > 0 ? t.championsWin(champions.join(', ')) : t.nobodyWins
  }

  return (
    <div className="result-overlay">
      <div className={hasWon ? 'result-card won' : 'result-card lost'} role="status">
        <h2>{self?.sittingOut ? t.roundOver : hasWon ? t.victory : t.defeat}</h2>
        <p>{outcome()}</p>
        <ul>
          {[...snapshot.roster].sort((a, b) => b.score - a.score).map((player) => (
            <li key={player.id} className={player.id === snapshot.selfId ? 'me' : undefined}>
              <span>{player.name}</span>
              <span>{isRanked && !player.sittingOut ? `+${player.roundScore}` : describe(player, t)}</span>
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
