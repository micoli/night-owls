import { INFECTION_STUN_SECONDS } from '../config'
import type { ModeRules } from './modeRules'

export const contagion: ModeRules = {
  hasTeams: true,
  hasJail: false,
  hasFlash: false,
  seekerCount: () => 1,
  capture: (target) => Object.assign(target, { role: 'seeker', stun: INFECTION_STUN_SECONDS }),
}
