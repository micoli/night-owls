import type { Player } from '../types'

export interface ModeRules {
  hasJail: boolean
  seekerCount: (players: number) => number
  capture: (hider: Player, jailCell: { x: number; y: number }) => void
}
