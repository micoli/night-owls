import { useI18n } from '../i18n/language'
import { MAZES } from '../shared/mazes'
import { isInSafeZone } from '../shared/safeZone'
import type { Snapshot } from '../shared/types'
import { FlashStatus } from './FlashStatus'
import { FuseStatus } from './FuseStatus'
import { JailStatus } from './JailStatus'
import { StunNotice } from './StunNotice'

export const Notices = ({ snapshot }: { snapshot: Snapshot }) => {
  const { t } = useI18n()
  if (snapshot.phase !== 'playing') return null

  const self = snapshot.roster.find((p) => p.id === snapshot.selfId)
  if (self?.sittingOut) {
    return (
      <div className="notices">
        <strong>{t.spectatingNotice}</strong>
      </div>
    )
  }

  const player = snapshot.players.find((p) => p.id === snapshot.selfId)
  if (!player) return null
  const isInExitZone = snapshot.exitOpen && isInSafeZone(MAZES[snapshot.mazeId], player.x, player.y)

  return (
    <div className="notices">
      {!snapshot.countdown && player.blinded > 0 && <strong>{t.blindedNotice}</strong>}
      {!snapshot.countdown && player.stun > 0 && <StunNotice seconds={player.stun} />}
      {snapshot.mode === 'armedPrey' && player.role === 'hider' && !self?.escaped && <FlashStatus player={player} />}
      {self?.escaped && <strong>{t.escapedNotice}</strong>}
      {!self?.escaped && !player.jailed && <FuseStatus player={player} fuses={snapshot.fuses} />}
      {!self?.escaped && <JailStatus player={player} snapshot={snapshot} />}
      {!self?.escaped && isInExitZone && (
        <strong>{player.role === 'hider' ? t.safeZone : t.jammedZone}</strong>
      )}
    </div>
  )
}
