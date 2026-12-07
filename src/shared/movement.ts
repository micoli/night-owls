import { PLAYER_RADIUS } from './config'
import { isWall, type Maze } from './map'

const collides = (maze: Maze, x: number, y: number, exitOpen: boolean): boolean =>
  [-PLAYER_RADIUS, PLAYER_RADIUS].some((ox) =>
    [-PLAYER_RADIUS, PLAYER_RADIUS].some((oy) => isWall(maze, x + ox, y + oy, exitOpen)),
  )

export const move = (maze: Maze, x: number, y: number, dx: number, dy: number, exitOpen = false) => {
  const nextX = collides(maze, x + dx, y, exitOpen) ? x : x + dx
  const nextY = collides(maze, nextX, y + dy, exitOpen) ? y : y + dy
  return { x: nextX, y: nextY }
}
