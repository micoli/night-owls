import { FLASH_BATTERY_COST, FLASH_BLIND_SECONDS, FLASH_COOLDOWN_SECONDS, FLASH_RANGE } from './config'
import type { Maze } from './map'
import type { Player } from './types'
import { hasLineOfSight } from './visibility'

export const canFlash = (player: Player) =>
  player.role === 'hider' &&
  !player.escaped &&
  !player.sittingOut &&
  player.stun === 0 &&
  player.flashCooldown === 0 &&
  player.battery >= FLASH_BATTERY_COST

// Blinds every seeker around, in all directions.
export const fireFlash = (maze: Maze, source: Player, others: Player[]): void => {
  source.battery -= FLASH_BATTERY_COST
  source.flashCooldown = FLASH_COOLDOWN_SECONDS
  others
    .filter((p) => p.role === 'seeker' && !p.sittingOut)
    .filter((p) => Math.hypot(p.x - source.x, p.y - source.y) <= FLASH_RANGE && hasLineOfSight(maze, source, p))
    .forEach((p) => {
      p.blinded = FLASH_BLIND_SECONDS
      p.stun = Math.max(p.stun, FLASH_BLIND_SECONDS)
      p.flashlight = false
    })
}
