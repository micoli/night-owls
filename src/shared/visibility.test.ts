import { describe, expect, it } from 'vitest'
import { TEST_MAZE, testPlayer } from './testMaze'
import { canSee, canSeeBeam, hasLineOfSight, isLit } from './visibility'

const source = testPlayer({ flashlight: true })

describe('visibility', () => {
  it('is blocked by walls', () => {
    expect(hasLineOfSight(TEST_MAZE, source, { x: 4.5, y: 1.5 })).toBe(true)
    expect(hasLineOfSight(TEST_MAZE, source, { x: 6.5, y: 1.5 })).toBe(false)
  })

  it('lights only what the switched on flashlight points at', () => {
    expect(isLit(TEST_MAZE, source, { x: 4.5, y: 1.5 })).toBe(true)
    expect(isLit(TEST_MAZE, source, { x: 1.5, y: 3.5 })).toBe(false)
    expect(isLit(TEST_MAZE, testPlayer({}), { x: 4.5, y: 1.5 })).toBe(false)
  })

  it('always shows seekers to each other', () => {
    const viewer = testPlayer({ id: 'a', role: 'seeker' })
    const target = testPlayer({ id: 'b', role: 'seeker', x: 10.5 })

    expect(canSee(TEST_MAZE, viewer, target)).toBe(true)
    expect(canSee(TEST_MAZE, testPlayer({ id: 'c' }), target)).toBe(false)
  })

  it('spots a beam without seeing who holds it', () => {
    const viewer = testPlayer({ id: 'viewer', x: 4.5, y: 3.5, angle: Math.PI })

    expect(canSeeBeam(TEST_MAZE, viewer, source)).toBe(true)
    expect(canSeeBeam(TEST_MAZE, viewer, testPlayer({}))).toBe(false)
  })
})
