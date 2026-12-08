import { JAIL_RADIUS, RESCUE_IMMUNITY_SECONDS, RESCUE_SECONDS, SAFE_ZONE_RADIUS } from './config'
import { isWall, type Maze } from './map'
import { safeZoneCenter } from './safeZone'
import type { Player } from './types'

type Point = { x: number; y: number }

const LANDMARK_CLEARANCE = 2.5

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

// The open floor cell closest to the middle of the maze, away from the other landmarks.
export const jailSpot = (maze: Maze): Point => {
  const exit = safeZoneCenter(maze)
  const center = { x: maze.width / 2, y: maze.height / 2 }
  const open = maze.rows
    .flatMap((row, y) => [...row].map((_, x) => ({ x: x + 0.5, y: y + 0.5 })))
    .filter(({ x, y }) =>
      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => !isWall(maze, x + dx, y + dy)),
    )
    .sort((a, b) => distance(a, center) - distance(b, center))
  const isClear = (spot: Point) =>
    distance(spot, exit) > SAFE_ZONE_RADIUS + JAIL_RADIUS &&
    [...maze.fuseSpots, ...maze.chargers].every((landmark) => distance(spot, landmark) > LANDMARK_CLEARANCE)
  return open.find(isClear) ?? open[0]
}

export class Jail {
  progress = 0

  constructor(
    readonly x: number,
    readonly y: number,
  ) {}

  // Returns the rescuers when they free the inmates.
  step(players: Player[], dt: number): Player[] {
    const active = players.filter((p) => !p.escaped && !p.sittingOut)
    const inmates = active.filter((p) => p.jailed)
    if (inmates.length === 0) {
      this.progress = 0
      return []
    }
    const around = active.filter((p) => !p.jailed && distance(p, this) <= JAIL_RADIUS)
    const rescuers = around.filter((p) => p.role === 'hider' && p.stun === 0)
    if (rescuers.length === 0) {
      this.progress = Math.max(0, this.progress - dt / RESCUE_SECONDS)
      return []
    }
    // A guarded jail is frozen.
    if (around.some((p) => p.role === 'seeker')) return []
    this.progress = Math.min(1, this.progress + dt / RESCUE_SECONDS)
    if (this.progress < 1) return []
    inmates.forEach((p) => Object.assign(p, { jailed: false, immunity: RESCUE_IMMUNITY_SECONDS }))
    this.progress = 0
    return rescuers
  }
}
