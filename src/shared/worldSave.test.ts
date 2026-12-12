import { describe, expect, it } from 'vitest'
import { World } from './world'

const playing = () => {
  const world = new World()
  world.add('a', 'A')
  world.add('b', 'B')
  world.setMode('prison')
  world.start(0)
  world.setInput('a', { turn: 0, thrust: 1, sneak: false, flashlight: true })
  world.step(4)
  return world
}

describe('world save', () => {
  it('survives a trip through JSON and resumes identically', () => {
    const world = playing()
    const restored = World.restore(JSON.parse(JSON.stringify(world.save())))

    expect(restored.snapshotFor('a')).toEqual(world.snapshotFor('a'))
    restored.step(0.5)
    world.step(0.5)
    expect(restored.snapshotFor('a').players.find((p) => p.id === 'a')).toEqual(
      world.snapshotFor('a').players.find((p) => p.id === 'a'),
    )
  })

  it('does not share state with the saved copy', () => {
    const world = playing()
    const save = world.save()
    world.step(1)

    expect(World.restore(save).snapshotFor('a').timeLeft).toBeGreaterThan(world.snapshotFor('a').timeLeft)
  })

  it('drops the players who do not come back to the new host in time', () => {
    const world = playing()
    world.holdPlacesBut('a')
    world.step(59)
    expect(world.has('b')).toBe(true)

    world.step(2)
    expect(world.has('b')).toBe(false)
    expect(world.has('a')).toBe(true)
  })

  it('keeps a player who reconnects', () => {
    const world = playing()
    world.holdPlacesBut('a')
    world.reconnect('b')
    world.step(61)

    expect(world.has('b')).toBe(true)
  })

  it('proposes another player as successor, unless migration is off', () => {
    const world = playing()
    world.host = 'a'
    expect(world.successor()).toBe('b')

    world.hostMigration = false
    expect(world.successor()).toBeNull()
  })
})
