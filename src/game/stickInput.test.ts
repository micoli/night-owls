import { describe, expect, it } from 'vitest'
import { isPushed, stickInput } from './stickInput'

const UP = -3 * (Math.PI / 4)

describe('stickInput', () => {
  it('ignores a barely touched stick', () => {
    expect(isPushed({ x: 0.1, y: 0 })).toBe(false)
    expect(isPushed({ x: 0.3, y: 0 })).toBe(true)
  })

  it('runs where the stick points on screen when pushed to the edge', () => {
    const input = stickInput({ x: 0, y: -1 }, UP)

    expect(input.turn).toBeCloseTo(0)
    expect(input).toMatchObject({ thrust: 1, sneak: false })
  })

  it('walks silently near the center', () => {
    expect(stickInput({ x: 0, y: -0.25 }, UP)).toMatchObject({ thrust: 0.5, sneak: true })
  })

  it('turns around before moving the opposite way', () => {
    const input = stickInput({ x: 0, y: 1 }, UP)

    expect(Math.abs(input.turn)).toBe(1)
    expect(input.thrust).toBe(0)
  })
})
