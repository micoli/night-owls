import { SAFE_ZONE_RADIUS } from './config'
import type { Maze, Spot } from './map'
import { safeZoneCenter } from './safeZone'

const WALL_RATIO = 0.24
const ATTEMPTS = 2000
const SPAWN_COUNT = 8
const FUSE_COUNT = 5
const CHARGER_COUNT = 3
const EXIT_POSITION = 0.65

type Random = () => number

// Seeded, so that every peer builds exactly the same mazes.
const createRandom = (seed: number): Random => {
  let state = seed
  return () => (state = (state * 48271) % 2147483647) / 2147483647
}

const isConnected = (grid: boolean[][]): boolean => {
  const floors = grid.flatMap((row, y) => row.flatMap((wall, x) => (wall ? [] : [{ x, y }])))
  const visited = new Set([`${floors[0].x},${floors[0].y}`])
  const queue = [floors[0]]
  for (const { x, y } of queue) {
    for (const next of [{ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 }]) {
      const key = `${next.x},${next.y}`
      if (grid[next.y][next.x] || visited.has(key)) continue
      visited.add(key)
      queue.push(next)
    }
  }
  return visited.size === floors.length
}

const randomShape = (random: Random): Spot[] => {
  if (random() < 0.2) return [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }]
  const isHorizontal = random() < 0.5
  const length = 2 + Math.floor(random() * 4)
  return Array.from({ length }, (_, i) => (isHorizontal ? { x: i, y: 0 } : { x: 0, y: i }))
}

const buildGrid = (width: number, height: number, random: Random): boolean[][] => {
  const grid = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => x === 0 || y === 0 || x === width - 1 || y === height - 1),
  )
  const target = (width - 2) * (height - 2) * WALL_RATIO
  let walls = 0
  for (let attempt = 0; attempt < ATTEMPTS && walls < target; attempt++) {
    const origin = {
      x: 1 + Math.floor(random() * (width - 2)),
      y: 1 + Math.floor(random() * (height - 2)),
    }
    const cells = randomShape(random)
      .map(({ x, y }) => ({ x: origin.x + x, y: origin.y + y }))
      .filter(({ x, y }) => x < width - 1 && y < height - 1 && !grid[y][x])
    cells.forEach(({ x, y }) => (grid[y][x] = true))
    if (isConnected(grid)) walls += cells.length
    else cells.forEach(({ x, y }) => (grid[y][x] = false))
  }
  return grid
}

// Each pick is the candidate farthest from everything already placed.
const spread = (candidates: Spot[], taken: Spot[], count: number): Spot[] => {
  const picked: Spot[] = []
  const clearance = (spot: Spot) =>
    Math.min(...[...taken, ...picked].map((other) => Math.hypot(spot.x - other.x, spot.y - other.y)))
  while (picked.length < count) {
    picked.push(candidates.reduce((best, spot) => (clearance(spot) > clearance(best) ? spot : best)))
  }
  return picked
}

export const generateMaze = (name: Maze['name'], width: number, height: number, seed: number): Maze => {
  const grid = buildGrid(width, height, createRandom(seed))
  const preferred = Math.floor(width * EXIT_POSITION)
  const [exitX] = Array.from({ length: width - 3 }, (_, i) => i + 1)
    .filter((x) => !grid[1][x] && !grid[1][x + 1])
    .sort((a, b) => Math.abs(a - preferred) - Math.abs(b - preferred))
  const exit = [{ x: exitX, y: 0 }, { x: exitX + 1, y: 0 }]
  const floors = grid.flatMap((row, y) =>
    row.flatMap((wall, x) => (wall ? [] : [{ x: x + 0.5, y: y + 0.5 }])),
  )
  const spawns = [floors[0], ...spread(floors, [floors[0]], SPAWN_COUNT - 1)]
  const center = safeZoneCenter({ exit })
  const outsideSafeZone = floors.filter(
    (spot) => Math.hypot(spot.x - center.x, spot.y - center.y) > SAFE_ZONE_RADIUS + 1,
  )
  const fuseSpots = spread(outsideSafeZone, spawns, FUSE_COUNT)
  const chargers = spread(outsideSafeZone, [...spawns, ...fuseSpots], CHARGER_COUNT)
  const rows = grid.map((row) => row.map((wall) => (wall ? '#' : '.')).join(''))
  return { name, width, height, rows, exit, spawns, fuseSpots, chargers }
}
