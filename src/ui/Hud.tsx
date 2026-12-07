import { useI18n } from '../i18n/language'
import { FUSES_TO_OPEN_EXIT } from '../shared/config'
import type { Snapshot } from '../shared/types'
import { BatteryGauge } from './BatteryGauge'

interface Props {
  snapshot: Snapshot | null
  code: string
  onQuit?: () => void
}

export const Hud = ({ snapshot, code, onQuit }: Props) => {
  const { t } = useI18n()
  if (!snapshot) {
    return (
      <div className="hud">
        <span>{t.connecting(code)}</span>
        {onQuit && <button onClick={onQuit}>{t.quit}</button>}
      </div>
    )
  }

  const self = snapshot.roster.find((p) => p.id === snapshot.selfId)
  const hiders = snapshot.roster.filter((p) => p.role === 'hider' && !p.escaped && !p.sittingOut).length
  const player = snapshot.players.find((p) => p.id === snapshot.selfId)
  const battery = player?.battery ?? 0
  const fuses = snapshot.fuses.filter((fuse) => fuse.progress >= 1).length

  return (
    <div className="hud">
      <strong>{code}</strong>
      <span>
        {self?.name} : {self && (self.sittingOut ? t.spectator : t[self.role])}
      </span>
      <BatteryGauge level={battery} />
      {snapshot.phase === 'playing' && (
        <span>
          {Math.ceil(snapshot.timeLeft)} s · {t.hidersLeft(hiders)} ·{' '}
          {snapshot.exitOpen && self?.role === 'hider'
            ? t.exitOpen
            : t.fuses(Math.min(fuses, FUSES_TO_OPEN_EXIT), FUSES_TO_OPEN_EXIT)}
        </span>
      )}
      {snapshot.phase === 'lobby' && <span>{t.waitingStart(snapshot.roster.length)}</span>}
      {onQuit && <button onClick={onQuit}>{t.quit}</button>}
    </div>
  )
}
