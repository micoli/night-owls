import { describe, expect, it } from 'vitest'
import * as config from '../config'
import type { GameMode } from '../types'
import { World } from '../world'

const IDLE = { turn: 0, thrust: 0, sneak: false, flashlight: false }

const start = (mode: GameMode = 'armedPrey') => {
  const world = new World()
  world.chooseMaze = () => 0
  world.add('seeker', 'A')
  world.add('hider', 'B')
  world.setMode(mode)
  world.start(0)
  world.countdown = 0
  Object.assign(world.players.get('seeker')!, { x: 1.5, y: 1.5, stun: 0 })
  Object.assign(world.players.get('hider')!, { x: 3.5, y: 1.5 })
  return world
}

const run = (world: World, seconds: number) => {
  for (let time = 0; time < seconds; time += 0.05) world.step(0.05)
}

const flash = (world: World) => {
  world.setInput('hider', { ...IDLE, flash: true })
  world.setInput('hider', IDLE)
  world.step(0.05)
}

const seeker = (world: World) => world.players.get('seeker')!
const hider = (world: World) => world.players.get('hider')!

describe('armed prey mode', () => {
  it('blinds a nearby seeker, who cannot move or light, at a battery cost', () => {
    const world = start()

    flash(world)
    world.setInput('seeker', { ...IDLE, thrust: 1, flashlight: true })
    run(world, 1)

    expect(seeker(world)).toMatchObject({ x: 1.5, flashlight: false })
    expect(seeker(world).blinded).toBeGreaterThan(0)
    expect(hider(world).battery).toBeCloseTo(1 - config.FLASH_BATTERY_COST)
  })

  it('wears off', () => {
    const world = start()

    flash(world)
    run(world, config.FLASH_BLIND_SECONDS + 0.1)

    expect(seeker(world)).toMatchObject({ blinded: 0, stun: 0 })
  })

  it('does not reach through walls or beyond its range', () => {
    const world = start()
    Object.assign(hider(world), { x: 1.5 + config.FLASH_RANGE + 1 })

    flash(world)

    expect(seeker(world).blinded).toBe(0)
  })

  it('needs time and battery before firing again', () => {
    const world = start()
    flash(world)
    const left = hider(world).battery

    flash(world)
    expect(hider(world).battery).toBe(left)

    run(world, config.FLASH_COOLDOWN_SECONDS)
    hider(world).battery = config.FLASH_BATTERY_COST / 2
    flash(world)
    expect(hider(world).battery).toBeCloseTo(config.FLASH_BATTERY_COST / 2)
  })

  it('is only available in this mode', () => {
    const world = start('contagion')

    flash(world)

    expect(seeker(world).blinded).toBe(0)
    expect(hider(world).battery).toBe(1)
  })
})
