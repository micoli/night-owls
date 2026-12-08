import { FLASH_COOLDOWN_SECONDS } from '../shared/config'
import type { Player } from '../shared/types'

const BURST_SECONDS = 0.4

// A blinded seeker stays dazzled; the author only sees a short burst.
export const FlashOverlay = ({ player }: { player: Player }) => {
  const burst = player.flashCooldown - (FLASH_COOLDOWN_SECONDS - BURST_SECONDS)
  const opacity = player.blinded > 0 ? Math.min(0.92, player.blinded) : Math.max(0, burst)
  if (opacity <= 0) return null

  return <div className="flash-overlay" style={{ opacity }} />
}
