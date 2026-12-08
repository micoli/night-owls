import type { Maze } from './map'
import type { Player } from './types'

export const TEST_MAZE: Maze = {
  name: { fr: 'Test', en: 'Test' },
  width: 12,
  height: 5,
  rows: ['############', '#....#.....#', '#....#.....#', '#..........#', '############'],
  exit: [
    { x: 7, y: 0 },
    { x: 8, y: 0 },
  ],
  spawns: [],
  fuseSpots: [],
  chargers: [],
}

export const testPlayer = (overrides: Partial<Player>) =>
  ({ id: 'me', role: 'hider', x: 1.5, y: 1.5, angle: 0, flashlight: false, ...overrides }) as Player
