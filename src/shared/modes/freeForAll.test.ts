import { describe, expect, it } from 'vitest'
import * as config from '../config'
import { World } from '../world'

const startFreeForAll = () => {
  const world = new World()
  world.chooseMaze = () => 0
  ;['a', 'b', 'c'].forEach((id) => world.add(id, id))
  world.setMode('freeForAll')
  world.start()
  world.countdown = 0
  return world
}

const run = (world: World, seconds: number) => {
  for (let time = 0; time < seconds; time += 0.05) world.step(0.05)
}

const player = (world: World, id: string) => world.players.get(id)!

const light = (world: World, id: string) =>
  world.setInput(id, { turn: 0, thrust: 0, sneak: false, flashlight: true })

const faceOff = (world: World) => {
  Object.assign(player(world, 'a'), { x: 1.5, y: 1.5, angle: 0 })
  Object.assign(player(world, 'b'), { x: 4.5, y: 1.5, angle: Math.PI })
}

describe('free for all mode', () => {
  it('has no seeker, no fuse and no head start', () => {
    const world = startFreeForAll()

    expect([...world.players.values()].every((p) => p.role === 'hider' && p.stun === 0)).toBe(true)
    expect(world.fuses).toEqual([])
    expect(world.exitOpen).toBe(false)
  })

  it('scores for lighting someone and sends them back to a spawn', () => {
    const world = startFreeForAll()
    faceOff(world)

    light(world, 'a')
    run(world, config.CATCH_SECONDS + 0.1)

    expect(player(world, 'a').score).toBe(config.CAPTURE_POINTS)
    expect(player(world, 'b').x).not.toBe(4.5)
    expect(player(world, 'b').immunity).toBeGreaterThan(0)
  })

  it('scores both players of a simultaneous face off', () => {
    const world = startFreeForAll()
    faceOff(world)

    light(world, 'a')
    light(world, 'b')
    run(world, config.CATCH_SECONDS + 0.1)

    expect(player(world, 'a').score).toBe(config.CAPTURE_POINTS)
    expect(player(world, 'b').score).toBe(config.CAPTURE_POINTS)
  })

  it('does not catch by contact alone', () => {
    const world = startFreeForAll()
    Object.assign(player(world, 'a'), { x: 1.5, y: 1.5 })
    Object.assign(player(world, 'b'), { x: 1.8, y: 1.5 })

    run(world, 2)

    expect(player(world, 'a').score + player(world, 'b').score).toBe(0)
  })

  it('lets everyone hear everyone', () => {
    const world = startFreeForAll()
    faceOff(world)

    world.setInput('a', { turn: 0, thrust: 1, sneak: false, flashlight: false })
    run(world, 0.1)

    expect(world.snapshotFor('b').noises).toHaveLength(1)
  })

  it('rewards the best score of the round when time runs out', () => {
    const world = startFreeForAll()
    faceOff(world)
    light(world, 'a')
    run(world, config.CATCH_SECONDS + 0.1)

    world.timeLeft = 0.01
    run(world, 0.1)

    expect(world.winner).toBe('everyone')
    expect(player(world, 'a').score).toBe(config.CAPTURE_POINTS + config.WIN_POINTS)
    expect(player(world, 'c').score).toBe(0)
  })

  it('counts the round score apart from the total', () => {
    const world = startFreeForAll()
    player(world, 'c').score = 500
    faceOff(world)
    light(world, 'a')
    run(world, config.CATCH_SECONDS + 0.1)

    expect(player(world, 'a').roundScore).toBe(config.CAPTURE_POINTS)
    expect(player(world, 'c').roundScore).toBe(0)
  })
})
