const ROWS = [
  '####################',
  '#........#.........#',
  '#..##....#....##...#',
  '#..##.........##...#',
  '#........#.........#',
  '####.#####.....#...#',
  '#.......#......#...#',
  '#..#....#..#####...#',
  '#..#...............#',
  '#..####..###..##...#',
  '#........#.........#',
  '#...##...#....#..#.#',
  '#...##.............#',
  '####################',
]

export const MAP_WIDTH = ROWS[0].length
export const MAP_HEIGHT = ROWS.length

// Two cells of the outer wall, wide enough to walk through with rotation controls.
export const EXIT_CELLS = [
  { x: 13, y: 0 },
  { x: 14, y: 0 },
]

export const isExit = (x: number, y: number): boolean =>
  EXIT_CELLS.some((cell) => cell.x === Math.floor(x) && cell.y === Math.floor(y))

export const isWall = (x: number, y: number, exitOpen = false): boolean => {
  if (exitOpen && isExit(x, y)) return false
  const cell = ROWS[Math.floor(y)]?.[Math.floor(x)]
  return cell === undefined || cell === '#'
}

export const SPAWNS = [
  { x: 1.5, y: 1.5 },
  { x: 18.5, y: 12.5 },
  { x: 18.5, y: 1.5 },
  { x: 1.5, y: 12.5 },
  { x: 11.5, y: 6.5 },
  { x: 5.5, y: 6.5 },
  { x: 11.5, y: 1.5 },
  { x: 11.5, y: 12.5 },
]

export const FUSE_SPOTS = [
  { x: 7.5, y: 3.5 },
  { x: 16.5, y: 4.5 },
  { x: 2.5, y: 6.5 },
  { x: 13.5, y: 8.5 },
  { x: 7.5, y: 12.5 },
]

export const CHARGERS = [
  { x: 10.5, y: 3.5 },
  { x: 1.5, y: 10.5 },
  { x: 17.5, y: 10.5 },
]
