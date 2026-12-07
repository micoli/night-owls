import { PLAYER_RADIUS } from './config'
import type { Maze } from './map'

export type Point = { x: number; y: number }
export type IsBlocked = (x: number, y: number) => boolean

const SAMPLE_STEP = 0.1
const NEIGHBOURS = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
]

const cellOf = ({ x, y }: Point): Point => ({ x: Math.floor(x), y: Math.floor(y) })
const centerOf = ({ x, y }: Point): Point => ({ x: x + 0.5, y: y + 0.5 })
const isSameCell = (a: Point, b: Point) => a.x === b.x && a.y === b.y

const canWalkStraight = (from: Point, to: Point, isBlocked: IsBlocked): boolean => {
  const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / SAMPLE_STEP)
  return Array.from({ length: steps }, (_, i) => (i + 1) / steps).every((t) => {
    const x = from.x + (to.x - from.x) * t
    const y = from.y + (to.y - from.y) * t
    return [-PLAYER_RADIUS, PLAYER_RADIUS].every((ox) =>
      [-PLAYER_RADIUS, PLAYER_RADIUS].every((oy) => !isBlocked(x + ox, y + oy)),
    )
  })
}

// Breadth-first search yielding each reachable cell with the cell it was reached from.
function* explore(maze: Maze, origin: Point, isBlocked: IsBlocked) {
  const indexOf = ({ x, y }: Point) => y * maze.width + x
  const visited = new Set([indexOf(origin)])
  const queue = [origin]
  for (const cell of queue) {
    for (const offset of NEIGHBOURS) {
      const next = { x: cell.x + offset.x, y: cell.y + offset.y }
      if (next.x < 0 || next.y < 0 || next.x >= maze.width || next.y >= maze.height) continue
      if (visited.has(indexOf(next))) continue
      visited.add(indexOf(next))
      yield { cell: next, parent: cell }
      if (!isBlocked(next.x, next.y)) queue.push(next)
    }
  }
}

export const nearestCell = (
  maze: Maze,
  from: Point,
  isBlocked: IsBlocked,
  matches: (x: number, y: number) => boolean,
): Point | null => {
  for (const { cell } of explore(maze, cellOf(from), isBlocked)) {
    if (matches(cell.x, cell.y)) return centerOf(cell)
  }
  return null
}

// Searching from the goal, the parent of the start cell is the next step towards it.
export const nextWaypoint = (maze: Maze, from: Point, goal: Point, isBlocked: IsBlocked): Point => {
  const start = cellOf(from)
  const end = cellOf(goal)
  if (isSameCell(start, end)) return goal
  for (const { cell, parent } of explore(maze, end, isBlocked)) {
    if (!isSameCell(cell, start)) continue
    const waypoint = centerOf(parent)
    return canWalkStraight(from, waypoint, isBlocked) ? waypoint : centerOf(start)
  }
  return from
}
