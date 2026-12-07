import { FUSE_RADIUS } from '../shared/config'
import type { Fuse, Player } from '../shared/types'

export const FuseStatus = ({ player, fuses }: { player: Player; fuses: Fuse[] }) => {
  const fuse = fuses.find((f) => Math.hypot(f.x - player.x, f.y - player.y) <= FUSE_RADIUS)
  if (!fuse) return null

  return (
    <strong>
      {player.role === 'hider' ? 'Activation' : 'Sabotage'} : borne à {Math.round(fuse.progress * 100)} %
    </strong>
  )
}
