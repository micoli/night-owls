import type { ModeRules } from './modeRules'

const PLAYERS_PER_SEEKER = 4

export const prison: ModeRules = {
  hasJail: true,
  // Seekers never get reinforcements, so large games start with more of them.
  seekerCount: (players) => Math.ceil(players / PLAYERS_PER_SEEKER),
  capture: (hider, { x, y }) => Object.assign(hider, { x, y, jailed: true, flashlight: false }),
}
