import { FUSES_TO_OPEN_EXIT } from '../shared/config'
import type { Snapshot } from '../shared/types'
import { BatteryGauge } from './BatteryGauge'

const ROLE_LABELS = { seeker: 'Chercheur', hider: 'Caché' }

interface Props {
  snapshot: Snapshot | null
  code: string
  onQuit?: () => void
}

export const Hud = ({ snapshot, code, onQuit }: Props) => {
  if (!snapshot) return <div className="hud">Connexion à la partie {code}…</div>

  const self = snapshot.roster.find((p) => p.id === snapshot.selfId)
  const hiders = snapshot.roster.filter((p) => p.role === 'hider' && !p.escaped && !p.sittingOut).length
  const player = snapshot.players.find((p) => p.id === snapshot.selfId)
  const battery = player?.battery ?? 0
  const fuses = snapshot.fuses.filter((fuse) => fuse.progress >= 1).length

  return (
    <div className="hud">
      <strong>{code}</strong>
      <span>
        {self?.name} : {self && (self.sittingOut ? 'Spectateur' : ROLE_LABELS[self.role])}
      </span>
      <BatteryGauge level={battery} />
      {snapshot.phase === 'playing' && (
        <span>
          {Math.ceil(snapshot.timeLeft)} s · {hiders} caché(s) ·{' '}
          {snapshot.exitOpen && self?.role === 'hider' ? 'SORTIE OUVERTE' : `Fusibles ${Math.min(fuses, FUSES_TO_OPEN_EXIT)}/${FUSES_TO_OPEN_EXIT}`}
        </span>
      )}
      {snapshot.phase === 'lobby' && <span>{snapshot.roster.length} joueur(s) · En attente du lancement</span>}
      {onQuit && <button onClick={onQuit}>Quitter</button>}
    </div>
  )
}
