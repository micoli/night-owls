export type Spot = { x: number; y: number }

export interface Maze {
  name: { fr: string; en: string }
  width: number
  height: number
  rows: string[]
  // Two cells of the outer wall, wide enough to walk through with rotation controls.
  exit: Spot[]
  spawns: Spot[]
  fuseSpots: Spot[]
  chargers: Spot[]
}

export const isExit = (maze: Maze, x: number, y: number): boolean =>
  maze.exit.some((cell) => cell.x === Math.floor(x) && cell.y === Math.floor(y))

export const isWall = (maze: Maze, x: number, y: number, exitOpen = false): boolean => {
  if (exitOpen && isExit(maze, x, y)) return false
  const cell = maze.rows[Math.floor(y)]?.[Math.floor(x)]
  return cell === undefined || cell === '#'
}
