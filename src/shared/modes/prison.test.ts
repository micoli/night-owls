import { describe, expect, it } from 'vitest'
import * as config from '../config'
import { jailSpot } from '../jail'
import { isWall } from '../map'
import { MAZES } from '../mazes'
import { World } from '../world'

const startPrison = (players = ['seeker', 'first', 'second']) => {
  const world = new World()
  world.chooseMaze = () => 0
  players.forEach((id) => world.add(id, id))
  world.setMode('prison')
  world.start(0)
  world.countdown = 0
  world.players.get('seeker')!.stun = 0
  return world
}

const run = (world: World, seconds: number) => {
  for (let time = 0; time < seconds; time += 0.05) world.step(0.05)
}

const player = (world: World, id: string) => world.players.get(id)!

const jail = (world: World, id: string) => {
  Object.assign(player(world, 'seeker'), { x: 1.5, y: 1.5 })
  Object.assign(player(world, id), { x: 1.8, y: 1.5 })
  run(world, config.CONTACT_CATCH_SECONDS + 0.1)
}

const comeToRescue = (world: World, id: string) => {
  const cell = world.snapshotFor(id).jail!
  Object.assign(player(world, 'seeker'), { x: 1.5, y: 1.5 })
  Object.assign(player(world, id), { x: cell.x + 0.8, y: cell.y })
}

describe('prison mode', () => {
  it('places the cell on open floor in every maze', () => {
    MAZES.forEach((maze) => {
      const { x, y } = jailSpot(maze)
      expect(isWall(maze, x, y), maze.name.en).toBe(false)
    })
  })

  it('locks a caught hider in the cell, still a hider', () => {
    const world = startPrison()

    jail(world, 'first')

    const caught = player(world, 'first')
    const cell = world.snapshotFor('first').jail!
    expect(caught).toMatchObject({ role: 'hider', jailed: true, x: cell.x, y: cell.y })
    expect(player(world, 'seeker').score).toBe(config.CAPTURE_POINTS)
  })

  it('keeps an inmate from moving or lighting', () => {
    const world = startPrison()
    jail(world, 'first')
    const { x, y } = player(world, 'first')

    world.setInput('first', { turn: 0, thrust: 1, sneak: false, flashlight: true })
    run(world, 1)

    expect(player(world, 'first')).toMatchObject({ x, y, flashlight: false })
  })

  it('frees the inmates when a teammate stays by the cell, and rewards the rescuer', () => {
    const world = startPrison()
    jail(world, 'first')

    comeToRescue(world, 'second')
    run(world, config.RESCUE_SECONDS + 0.1)

    expect(player(world, 'first').jailed).toBe(false)
    expect(player(world, 'first').immunity).toBeGreaterThan(0)
    expect(player(world, 'second').score).toBe(config.RESCUE_POINTS)
  })

  it('does not free anyone while a seeker guards the cell', () => {
    const world = startPrison()
    jail(world, 'first')
    comeToRescue(world, 'second')
    const cell = world.snapshotFor('second').jail!

    Object.assign(player(world, 'seeker'), { x: cell.x - 1, y: cell.y, stun: 99 })
    run(world, config.RESCUE_SECONDS + 1)

    expect(player(world, 'first').jailed).toBe(true)
  })

  it('ends with a seeker victory once every hider is locked up', () => {
    const world = startPrison()

    jail(world, 'first')
    jail(world, 'second')

    expect(world.winner).toBe('seeker')
  })

  it('starts large games with several seekers', () => {
    const world = startPrison(['seeker', 'b', 'c', 'd', 'e'])

    expect([...world.players.values()].filter((p) => p.role === 'seeker')).toHaveLength(2)
  })

  it('only changes mode between rounds', () => {
    const world = startPrison()

    world.setMode('contagion')

    expect(world.mode).toBe('prison')
  })
})
