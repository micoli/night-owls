import { RESPAWN_IMMUNITY_SECONDS, RESPAWN_STUN_SECONDS } from '../config'
import type { ModeRules } from './modeRules'

export const freeForAll: ModeRules = {
  hasTeams: false,
  hasJail: false,
  hasFlash: false,
  seekerCount: () => 0,
  capture: (target, { respawn: { x, y } }) =>
    Object.assign(target, {
      x,
      y,
      battery: 1,
      flashlight: false,
      stun: RESPAWN_STUN_SECONDS,
      immunity: RESPAWN_IMMUNITY_SECONDS,
    }),
}
