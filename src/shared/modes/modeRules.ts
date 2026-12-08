import type { Player } from '../types'

type Point = { x: number; y: number }

export interface ModeRules {
  // Without teams, everyone hunts everyone and there is no objective but the score.
  hasTeams: boolean
  hasJail: boolean
  seekerCount: (players: number) => number
  capture: (target: Player, places: { jail: Point; respawn: Point }) => void
}
