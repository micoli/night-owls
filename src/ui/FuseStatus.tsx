import { useI18n } from '../i18n/language'
import { FUSE_RADIUS } from '../shared/config'
import type { Fuse, Player } from '../shared/types'

export const FuseStatus = ({ player, fuses }: { player: Player; fuses: Fuse[] }) => {
  const { t } = useI18n()
  const fuse = fuses.find((f) => Math.hypot(f.x - player.x, f.y - player.y) <= FUSE_RADIUS)
  if (!fuse) return null

  const describe = player.role === 'hider' ? t.activation : t.sabotage

  return <strong>{describe(Math.round(fuse.progress * 100))}</strong>
}
