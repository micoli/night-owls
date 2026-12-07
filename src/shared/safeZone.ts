import { SAFE_ZONE_RADIUS } from './config'
import type { Maze } from './map'

export const safeZoneCenter = ({ exit }: Pick<Maze, 'exit'>) => ({
  x: exit.reduce((sum, cell) => sum + cell.x + 0.5, 0) / exit.length,
  y: exit[0].y + 1,
})

export const isInSafeZone = (maze: Maze, x: number, y: number): boolean => {
  const center = safeZoneCenter(maze)
  return Math.hypot(x - center.x, y - center.y) <= SAFE_ZONE_RADIUS
}
