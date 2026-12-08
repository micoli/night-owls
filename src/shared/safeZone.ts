import { SAFE_ZONE_RADIUS } from './config'
import type { Maze } from './map'

type ExitWall = Pick<Maze, 'exit' | 'width' | 'height'>

export const exitInward = ({ exit: [first], width, height }: ExitWall) => {
  if (first.y === 0) return { x: 0, y: 1 }
  if (first.y === height - 1) return { x: 0, y: -1 }
  if (first.x === 0) return { x: 1, y: 0 }
  if (first.x === width - 1) return { x: -1, y: 0 }
  throw new Error('The exit must be on the outer wall')
}

// Center of the inner face of the exit.
export const safeZoneCenter = (maze: ExitWall) => {
  const inward = exitInward(maze)
  const middle = (axis: 'x' | 'y') =>
    maze.exit.reduce((sum, cell) => sum + cell[axis] + 0.5, 0) / maze.exit.length
  return { x: middle('x') + inward.x / 2, y: middle('y') + inward.y / 2 }
}

export const isInSafeZone = (maze: Maze, x: number, y: number): boolean => {
  const center = safeZoneCenter(maze)
  return Math.hypot(x - center.x, y - center.y) <= SAFE_ZONE_RADIUS
}
