import { describe, expect, it } from 'vitest'
import { isExit, isWall } from './map'
import { move } from './movement'
import { TEST_MAZE } from './testMaze'

describe('isWall', () => {
  it('treats everything outside the maze as a wall', () => {
    expect(isWall(TEST_MAZE, -1, 1)).toBe(true)
    expect(isWall(TEST_MAZE, 1, 99)).toBe(true)
  })

  it('lets only the open exit through', () => {
    expect(isExit(TEST_MAZE, 7.5, 0.5)).toBe(true)
    expect(isWall(TEST_MAZE, 7.5, 0.5)).toBe(true)
    expect(isWall(TEST_MAZE, 7.5, 0.5, true)).toBe(false)
    expect(isWall(TEST_MAZE, 2.5, 0.5, true)).toBe(true)
  })
})

describe('move', () => {
  it('moves freely on the floor', () => {
    expect(move(TEST_MAZE, 1.5, 1.5, 0.5, 0.5)).toEqual({ x: 2, y: 2 })
  })

  it('slides along a wall', () => {
    expect(move(TEST_MAZE, 4.5, 1.5, 0.5, 0.5)).toEqual({ x: 4.5, y: 2 })
  })

  it('goes through the exit once it is open', () => {
    expect(move(TEST_MAZE, 8, 1.5, 0, -0.8)).toEqual({ x: 8, y: 1.5 })
    expect(move(TEST_MAZE, 8, 1.5, 0, -0.8, true).y).toBeCloseTo(0.7)
  })
})
