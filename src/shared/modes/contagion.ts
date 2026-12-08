import { INFECTION_STUN_SECONDS } from '../config'
import type { ModeRules } from './modeRules'

export const contagion: ModeRules = {
  hasJail: false,
  seekerCount: () => 1,
  capture: (hider) => Object.assign(hider, { role: 'seeker', stun: INFECTION_STUN_SECONDS }),
}
