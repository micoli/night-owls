import { isInSafeZone } from '../shared/safeZone'
import type { Snapshot } from '../shared/types'
import { FuseStatus } from './FuseStatus'
import { StunNotice } from './StunNotice'

export const Notices = ({ snapshot }: { snapshot: Snapshot }) => {
  if (snapshot.phase !== 'playing') return null

  const self = snapshot.roster.find((p) => p.id === snapshot.selfId)
  if (self?.sittingOut) {
    return (
      <div className="notices">
        <strong>Spectateur jusqu'à la prochaine manche</strong>
      </div>
    )
  }

  const player = snapshot.players.find((p) => p.id === snapshot.selfId)
  if (!player) return null
  const isInExitZone = snapshot.exitOpen && isInSafeZone(player.x, player.y)

  return (
    <div className="notices">
      {!snapshot.countdown && player.stun > 0 && <StunNotice seconds={player.stun} />}
      {self?.escaped && <strong>Tu t'es échappé !</strong>}
      {!self?.escaped && <FuseStatus player={player} fuses={snapshot.fuses} />}
      {!self?.escaped && isInExitZone && (
        <strong>{player.role === 'hider' ? 'Zone sûre' : 'Zone de sortie : lampe inopérante'}</strong>
      )}
    </div>
  )
}
