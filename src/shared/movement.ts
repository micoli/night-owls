import { PLAYER_RADIUS } from './config'
import { isWall } from './map'

const collides = (x: number, y: number, exitOpen: boolean): boolean =>
  [-PLAYER_RADIUS, PLAYER_RADIUS].some((ox) =>
    [-PLAYER_RADIUS, PLAYER_RADIUS].some((oy) => isWall(x + ox, y + oy, exitOpen)),
  )

export const move = (x: number, y: number, dx: number, dy: number, exitOpen = false) => {
  const nextX = collides(x + dx, y, exitOpen) ? x : x + dx
  const nextY = collides(nextX, y + dy, exitOpen) ? y : y + dy
  return { x: nextX, y: nextY }
}
