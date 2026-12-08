import { describe, expect, it } from 'vitest'
import { SAFE_ZONE_RADIUS } from './config'
import { exitInward, isInSafeZone, safeZoneCenter } from './safeZone'
import { TEST_MAZE } from './testMaze'

const withExit = (first: { x: number; y: number }, second: { x: number; y: number }) => ({
  ...TEST_MAZE,
  exit: [first, second],
})

describe('safe zone', () => {
  it.each([
    ['top', withExit({ x: 7, y: 0 }, { x: 8, y: 0 }), { x: 0, y: 1 }, { x: 8, y: 1 }],
    ['bottom', withExit({ x: 7, y: 4 }, { x: 8, y: 4 }), { x: 0, y: -1 }, { x: 8, y: 4 }],
    ['left', withExit({ x: 0, y: 1 }, { x: 0, y: 2 }), { x: 1, y: 0 }, { x: 1, y: 2 }],
    ['right', withExit({ x: 11, y: 1 }, { x: 11, y: 2 }), { x: -1, y: 0 }, { x: 11, y: 2 }],
  ])('is centered on the inner face of a %s exit', (_, maze, inward, center) => {
    expect(exitInward(maze)).toEqual(inward)
    expect(safeZoneCenter(maze)).toEqual(center)
  })

  it('rejects an exit away from the outer wall', () => {
    expect(() => exitInward(withExit({ x: 3, y: 2 }, { x: 4, y: 2 }))).toThrow()
  })

  it('covers its radius only', () => {
    expect(isInSafeZone(TEST_MAZE, 8, 1 + SAFE_ZONE_RADIUS)).toBe(true)
    expect(isInSafeZone(TEST_MAZE, 8, 1.1 + SAFE_ZONE_RADIUS)).toBe(false)
  })
})
