import { SAFE_ZONE_RADIUS } from './config'
import { EXIT_CELLS } from './map'

export const SAFE_ZONE_CENTER = {
  x: EXIT_CELLS.reduce((sum, cell) => sum + cell.x + 0.5, 0) / EXIT_CELLS.length,
  y: EXIT_CELLS[0].y + 1,
}

export const isInSafeZone = (x: number, y: number): boolean =>
  Math.hypot(x - SAFE_ZONE_CENTER.x, y - SAFE_ZONE_CENTER.y) <= SAFE_ZONE_RADIUS
