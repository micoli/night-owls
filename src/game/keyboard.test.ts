import { beforeAll, describe, expect, it, vi } from 'vitest'
import { stickInput } from './stickInput'

const listeners = new Map<string, (event: object) => void>()
let keyboard: typeof import('./keyboard')

beforeAll(async () => {
  vi.stubGlobal('window', {
    addEventListener: (type: string, listener: (event: object) => void) => listeners.set(type, listener),
  })
  vi.stubGlobal('HTMLInputElement', class {})
  keyboard = await import('./keyboard')
})

const hold = (...codes: string[]) => {
  listeners.get('blur')!({})
  codes.forEach((code) => listeners.get('keydown')!({ code, target: null }))
  return keyboard.readKeyboard()
}

// World heading that points to the top of the screen.
const UP = -3 * (Math.PI / 4)

describe('keyboard', () => {
  it('points where the keys point on screen', () => {
    expect(hold('KeyW')).toEqual({ x: 0, y: -1 })
    expect(hold('ArrowRight')).toEqual({ x: 1, y: 0 })
    expect(hold('KeyW', 'KeyS')).toEqual({ x: 0, y: 0 })
  })

  it('is no faster in diagonal', () => {
    const { x, y } = hold('KeyW', 'KeyD')

    expect(Math.hypot(x, y)).toBeCloseTo(1)
  })

  it('runs, or sneaks with shift', () => {
    expect(stickInput(hold('KeyW'), UP)).toMatchObject({ thrust: 1, sneak: false })
    expect(stickInput(hold('KeyW', 'ShiftLeft'), UP)).toMatchObject({ thrust: 1, sneak: true })
  })
})
