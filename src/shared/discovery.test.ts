import { describe, expect, it } from 'vitest'
import { PLAYER_RADIUS } from './config'
import { Discovery } from './discovery'
import { World } from './world'

const explore = (x: number, y: number, flashlight: boolean) => {
  const world = new World()
  world.chooseMaze = () => 0
  world.add('me', 'A')
  world.add('other', 'B')
  world.start(1)
  world.countdown = 0
  Object.assign(world.players.get('me')!, { x, y, angle: 0 })
  world.setInput('me', { turn: 0, thrust: 0, sneak: false, flashlight })
  world.step(0.01)
  const discovery = new Discovery()
  discovery.update(world.snapshotFor('me'))
  return discovery
}

describe('Discovery', () => {
  it('reveals lit cells up to the first wall only', () => {
    const discovery = explore(5.5, 1.5, true)
    expect(discovery.has(8.5, 1.5)).toBe(true)
    expect(discovery.has(9.5, 1.5)).toBe(true)
    expect(discovery.has(10.5, 1.5)).toBe(false)
  })

  it('only reveals the current cell in the dark', () => {
    const discovery = explore(5.5, 1.5, false)
    expect(discovery.has(5.5, 1.5)).toBe(true)
    expect(discovery.has(6.5, 1.5)).toBe(false)
    expect(discovery.has(5.5, 0.5)).toBe(false)
  })

  it('reveals a wall touched in the dark', () => {
    const discovery = explore(5.5, 1 + PLAYER_RADIUS, false)
    expect(discovery.has(5.5, 0.5)).toBe(true)
  })
})
