import type { ModeRules } from './modeRules'

const PLAYERS_PER_SEEKER = 4

export const prison: ModeRules = {
  hasTeams: true,
  hasJail: true,
  hasFlash: false,
  // Seekers never get reinforcements, so large games start with more of them.
  seekerCount: (players) => Math.ceil(players / PLAYERS_PER_SEEKER),
  capture: (target, { jail: { x, y } }) => Object.assign(target, { x, y, jailed: true, flashlight: false }),
}
