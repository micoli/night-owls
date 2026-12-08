import { useI18n } from '../i18n/language'
import { JAIL_RADIUS } from '../shared/config'
import type { Player, Snapshot } from '../shared/types'

export const JailStatus = ({ player, snapshot }: { player: Player; snapshot: Snapshot }) => {
  const { t } = useI18n()
  const { jail, roster } = snapshot
  if (!jail) return null

  const percent = Math.round(jail.progress * 100)
  if (player.jailed) return <strong>{t.jailedNotice(percent)}</strong>
  if (player.role !== 'hider' || !roster.some((p) => p.jailed)) return null
  if (Math.hypot(jail.x - player.x, jail.y - player.y) > JAIL_RADIUS) return null

  return <strong>{t.rescuing(percent)}</strong>
}
