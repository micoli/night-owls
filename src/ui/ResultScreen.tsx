import type { Role, RosterEntry, Snapshot } from '../shared/types'

const TITLES: Record<Role, string> = {
  seeker: 'Les chercheurs gagnent',
  hider: 'Les cachés gagnent',
}

const describe = ({ role, escaped, sittingOut }: RosterEntry) => {
  if (sittingOut) return 'Spectateur'
  if (escaped) return 'Évadé'
  return role === 'seeker' ? 'Chercheur' : 'Caché'
}

interface Props {
  snapshot: Snapshot
  winner: Role
  onRestart?: () => void
}

export const ResultScreen = ({ snapshot, winner, onRestart }: Props) => {
  const self = snapshot.roster.find((p) => p.id === snapshot.selfId)
  const hasWon = !self?.sittingOut && self?.role === winner

  return (
    <div className="result-overlay">
      <div className={hasWon ? 'result-card won' : 'result-card lost'} role="status">
        <h2>{self?.sittingOut ? 'Manche terminée' : hasWon ? 'Victoire !' : 'Défaite'}</h2>
        <p>{TITLES[winner]}</p>
        <ul>
          {snapshot.roster.map((player) => (
            <li key={player.id} className={player.id === snapshot.selfId ? 'me' : undefined}>
              <span>{player.name}</span>
              <span>{describe(player)}</span>
            </li>
          ))}
        </ul>
        {onRestart ? (
          <button className="start-button" onClick={onRestart}>
            ▶ Rejouer
          </button>
        ) : (
          <small>En attente de l'hôte</small>
        )}
      </div>
    </div>
  )
}
