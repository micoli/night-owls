import { describe, expect, it } from 'vitest'
import { isWall } from './map'
import { MAZES } from './mazes'
import { exitInward } from './safeZone'

describe('exits', () => {
  it('open onto the floor from the outer wall of every maze', () => {
    MAZES.forEach((maze) => {
      const inward = exitInward(maze)
      expect(maze.exit, maze.name.en).toHaveLength(2)
      maze.exit.forEach(({ x, y }) => {
        expect(isWall(maze, x, y), maze.name.en).toBe(true)
        expect(isWall(maze, x + inward.x, y + inward.y), maze.name.en).toBe(false)
      })
    })
  })

  it('are spread over the four sides', () => {
    const sides = new Set(MAZES.map((maze) => JSON.stringify(exitInward(maze))))

    expect(sides.size).toBe(4)
  })
})
