import { useI18n } from '../i18n/language'
import { FUSES_TO_OPEN_EXIT } from '../shared/config'
import type { Snapshot } from '../shared/types'
import { BatteryGauge } from './BatteryGauge'
import { InviteButton } from './InviteButton'

interface Props {
  snapshot: Snapshot | null
  code: string
  shareable?: boolean
}

export const Hud = ({ snapshot, code, shareable }: Props) => {
  const { t } = useI18n()
  if (!snapshot) return null

  const self = snapshot.roster.find((p) => p.id === snapshot.selfId)
  const hiders = snapshot.roster.filter((p) => p.role === 'hider' && !p.escaped && !p.sittingOut && !p.jailed).length
  const jailed = snapshot.roster.filter((p) => p.jailed).length
  const player = snapshot.players.find((p) => p.id === snapshot.selfId)
  const battery = player?.battery ?? 0
  const fuses = snapshot.fuses.filter((fuse) => fuse.progress >= 1).length

  return (
    <div className="hud">
      {shareable ? <InviteButton code={code} /> : <strong>{code}</strong>}
      <span>
        {self?.name} : {self && (self.sittingOut ? t.spectator : t[self.role])}
      </span>
      <BatteryGauge level={battery} />
      <strong>{t.points(self?.score ?? 0)}</strong>
      {snapshot.phase === 'playing' && (
        <span>
          {Math.ceil(snapshot.timeLeft)} s · {t.hidersLeft(hiders)} ·{' '}
          {snapshot.mode === 'prison' && `${t.jailedCount(jailed)} · `}
          {snapshot.exitOpen && self?.role === 'hider'
            ? t.exitOpen
            : t.fuses(Math.min(fuses, FUSES_TO_OPEN_EXIT), FUSES_TO_OPEN_EXIT)}
        </span>
      )}
      {snapshot.phase === 'lobby' && <span>{t.waitingStart(snapshot.roster.length)}</span>}
    </div>
  )
}
