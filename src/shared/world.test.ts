import { describe, expect, it } from 'vitest'
import {
  BATTERY_SECONDS,
  CAPTURE_POINTS,
  CATCH_SECONDS,
  CONTACT_CATCH_SECONDS,
  CONTACT_RADIUS,
  FUSE_DRIFT_SECONDS,
  FUSE_POINTS,
  WIN_POINTS,
  COUNTDOWN_SECONDS,
  FUSES_TO_OPEN_EXIT,
  FUSE_SECONDS,
  HEAD_START_SECONDS,
  READY_CHECK_SECONDS,
  RECHARGE_SECONDS,
  ROUND_SECONDS,
  TURN_SPEED,
} from './config'
import { isWall } from './map'
import { MAZES } from './mazes'
import type { Player } from './types'
import { World } from './world'

const MANOR = MAZES[0]
const { chargers: CHARGERS, exit: EXIT_CELLS, fuseSpots: FUSE_SPOTS } = MANOR

const createWorld = () => {
  const world = new World()
  world.chooseMaze = () => 0
  return world
}

const setup = () => {
  const world = createWorld()
  world.add('seeker', 'A')
  world.add('hider', 'B')
  world.start(0)
  world.countdown = 0
  const seeker = world.players.get('seeker')!
  const hider = world.players.get('hider')!
  Object.assign(seeker, { x: 1.5, y: 1.5, stun: 0 })
  Object.assign(hider, { x: 4.5, y: 1.5 })
  return { world, seeker, hider }
}

const aim = (world: World, angle: number) => {
  world.players.get('seeker')!.angle = angle
  world.setInput('seeker', { turn: 0, thrust: 0, sneak: false, flashlight: true })
}

const walkNorth = (world: World, hider: Player) => {
  Object.assign(hider, { x: 14, y: 1.5, angle: -Math.PI / 2 })
  world.setInput(hider.id, { turn: 0, thrust: 1, sneak: false, flashlight: false })
  for (let i = 0; i < 20; i++) world.step(0.05)
}

describe('World', () => {
  it('hides a player outside the flashlight cone', () => {
    const { world } = setup()
    aim(world, Math.PI)
    world.step(0.05)
    expect(world.snapshotFor('seeker').players.map((p) => p.id)).toEqual(['seeker'])
  })

  it('hides a player behind a wall', () => {
    const { world, hider } = setup()
    Object.assign(hider, { x: 10.5, y: 1.5 })
    Object.assign(world.players.get('seeker')!, { x: 8.5, y: 1.5 })
    aim(world, 0)
    world.step(0.05)
    expect(world.snapshotFor('seeker').players).toHaveLength(1)
  })

  it('infects a hider kept in the light and ends the round', () => {
    const { world, hider } = setup()
    aim(world, 0)
    world.step(CATCH_SECONDS)
    expect(hider.role).toBe('seeker')
    expect(world.winner).toBe('seeker')
  })

  it('gives the hiders a head start', () => {
    const world = createWorld()
    world.add('seeker', 'A')
    world.add('hider', 'B')
    world.start(0)
    world.countdown = 0
    world.step(HEAD_START_SECONDS / 2)
    expect(world.players.get('seeker')!.flashlight).toBe(false)
  })

  it('lets the seekers win when time runs out', () => {
    const { world } = setup()
    aim(world, Math.PI)
    world.step(ROUND_SECONDS)
    expect(world.winner).toBe('seeker')
  })

  it('turns the player and moves along the heading', () => {
    const { world, seeker } = setup()
    world.setInput('seeker', { turn: 1, thrust: 0, sneak: false, flashlight: true })
    world.step(Math.PI / 2 / TURN_SPEED)
    expect(seeker.angle).toBeCloseTo(Math.PI / 2)
    world.setInput('seeker', { turn: 0, thrust: 1, sneak: false, flashlight: true })
    world.step(0.1)
    expect(seeker.x).toBeCloseTo(1.5)
    expect(seeker.y).toBeGreaterThan(1.5)
  })
  it('opens the exit after enough fuses and lets a hider escape', () => {
    const { world, hider } = setup()
    aim(world, Math.PI)
    FUSE_SPOTS.slice(0, FUSES_TO_OPEN_EXIT).forEach((spot) => {
      Object.assign(hider, spot)
      world.step(FUSE_SECONDS)
    })
    expect(world.exitOpen).toBe(true)
    walkNorth(world, hider)
    expect(hider.escaped).toBe(true)
    expect(world.winner).toBe('hider')
  })

  it('lets seekers hear running hiders but not sneaking ones', () => {
    const { world } = setup()
    aim(world, Math.PI)
    const walk = (sneak: boolean) => {
      world.setInput('hider', { turn: 0, thrust: 1, sneak, flashlight: false })
      world.step(0.1)
      return world.snapshotFor('seeker').noises
    }
    expect(walk(true)).toHaveLength(0)
    expect(walk(false).map((noise) => noise.kind)).toEqual(['hider'])
  })

  it('drains the battery and recharges it on a charger', () => {
    const { world, seeker } = setup()
    aim(world, Math.PI)
    world.setInput('seeker', { turn: 0, thrust: 0, sneak: false, flashlight: true })
    world.step(BATTERY_SECONDS)
    world.step(0.05)
    expect(seeker.flashlight).toBe(false)
    Object.assign(seeker, CHARGERS[0])
    world.step(RECHARGE_SECONDS)
    expect(seeker.battery).toBe(1)
  })

  it('places every objective on a free cell', () => {
    const spots = [...FUSE_SPOTS, ...CHARGERS]
    expect(spots.filter((spot) => isWall(MANOR, spot.x, spot.y))).toEqual([])
  })

  it('lets a seeker reset a fuse, but freezes a contested one', () => {
    const { world, seeker, hider } = setup()
    aim(world, Math.PI)
    const fuse = world.fuses[0]
    fuse.progress = 1
    Object.assign(seeker, FUSE_SPOTS[0])
    world.step(FUSE_SECONDS / 2)
    expect(fuse.progress).toBeCloseTo(0.5)
    Object.assign(hider, FUSE_SPOTS[0])
    seeker.angle = Math.PI
    hider.x += 0.5
    world.step(0.1)
    expect(fuse.progress).toBeCloseTo(0.5)
  })

  it('freezes players until the round is started', () => {
    const world = createWorld()
    world.add('host', 'A')
    const player = world.players.get('host')!
    const { x, y, angle } = player
    world.setInput('host', { turn: 1, thrust: 1, sneak: false, flashlight: true })
    world.step(0.5)
    expect(player).toMatchObject({ x, y, angle })
  })

  it('keeps the outer wall closed until enough fuses are on', () => {
    const { world, hider } = setup()
    aim(world, Math.PI)
    walkNorth(world, hider)
    expect(hider.escaped).toBe(false)
    expect(hider.y).toBeGreaterThan(1)
    EXIT_CELLS.forEach(({ x, y }) => {
      expect(isWall(MANOR, x, y)).toBe(true)
      expect(isWall(MANOR, x, y + 1)).toBe(false)
    })
  })

  it('does not let seekers walk through the open exit', () => {
    const { world, seeker } = setup()
    world.fuses.forEach((fuse) => (fuse.progress = 1))
    expect(world.snapshotFor('seeker').exitOpen).toBe(true)
    walkNorth(world, seeker)
    expect(seeker.y).toBeGreaterThan(1)
  })

  it('protects hiders near the open exit', () => {
    const { world, seeker, hider } = setup()
    aim(world, Math.PI)
    Object.assign(seeker, { x: 18.5, y: 1.5 })
    Object.assign(hider, { x: 13.5, y: 1.5 })
    world.fuses.forEach((fuse) => (fuse.progress = 1))
    world.step(CATCH_SECONDS)
    expect(seeker.flashlight).toBe(true)
    expect(hider.role).toBe('hider')
  })

  it('jams the flashlight of a seeker standing in the exit zone', () => {
    const { world, seeker } = setup()
    aim(world, 0)
    Object.assign(seeker, { x: 13.5, y: 1.5 })
    world.step(0.05)
    expect(seeker.flashlight).toBe(true)
    world.fuses.forEach((fuse) => (fuse.progress = 1))
    world.step(0.05)
    expect(seeker.flashlight).toBe(false)
  })

  it('holds everyone and the clock during the countdown', () => {
    const world = createWorld()
    world.add('seeker', 'A')
    world.add('hider', 'B')
    world.start(0)
    const hider = world.players.get('hider')!
    const { x } = hider
    world.setInput('hider', { turn: 0, thrust: 1, sneak: false, flashlight: true })
    world.step(COUNTDOWN_SECONDS - 1)
    expect(hider.x).toBe(x)
    expect(world.timeLeft).toBe(ROUND_SECONDS)
    expect(world.snapshotFor('hider').countdown).toBeCloseTo(1)
  })

  it('catches a touched hider in the dark', () => {
    const { world, seeker, hider } = setup()
    Object.assign(hider, { x: seeker.x + CONTACT_RADIUS / 2, y: seeker.y })
    world.step(CONTACT_CATCH_SECONDS / 2)
    expect(seeker.flashlight).toBe(false)
    expect(hider.exposure).toBeCloseTo(0.5)
    world.step(CONTACT_CATCH_SECONDS / 2)
    expect(hider.role).toBe('seeker')
  })

  it('does not catch by contact in the exit zone or while stunned', () => {
    const { world, seeker, hider } = setup()
    Object.assign(seeker, { x: 13.5, y: 1.5, stun: 5 })
    Object.assign(hider, { x: 13.8, y: 1.5 })
    world.step(1)
    expect(hider.role).toBe('hider')
    seeker.stun = 0
    world.fuses.forEach((fuse) => (fuse.progress = 1))
    world.step(0.1)
    expect(hider.exposure).toBe(0)
  })

  it('shows a hider the light of a seeker hidden behind a corner', () => {
    const { world, seeker, hider } = setup()
    Object.assign(seeker, { x: 2.5, y: 4.5 })
    Object.assign(hider, { x: 4.5, y: 6.5 })
    aim(world, 0)
    world.step(0.05)
    const snapshot = world.snapshotFor('hider')
    expect(snapshot.players.map((p) => p.id)).toEqual(['hider'])
    expect(snapshot.glows.map((g) => g.id)).toEqual(['seeker'])
    aim(world, Math.PI)
    world.step(0.05)
    expect(world.snapshotFor('hider').glows).toEqual([])
  })

  it('slowly drains an abandoned fuse unless it is complete', () => {
    const { world } = setup()
    const [partial, complete] = world.fuses
    partial.progress = 0.5
    complete.progress = 1
    world.step(FUSE_DRIFT_SECONDS / 4)
    expect(partial.progress).toBeCloseTo(0.25)
    expect(complete.progress).toBe(1)
  })

  it('restores a completed fuse when the saboteur leaves too early', () => {
    const { world, seeker } = setup()
    const fuse = world.fuses[0]
    fuse.progress = 1
    Object.assign(seeker, FUSE_SPOTS[0])
    world.step(FUSE_SECONDS / 2)
    Object.assign(seeker, { x: 1.5, y: 1.5 })
    world.step(FUSE_DRIFT_SECONDS / 4)
    expect(fuse.progress).toBeCloseTo(0.75)
    world.step(FUSE_DRIFT_SECONDS)
    expect(fuse.progress).toBe(1)
  })

  it('scores a completed activation and a completed sabotage', () => {
    const { world, seeker, hider } = setup()
    aim(world, Math.PI)
    Object.assign(hider, FUSE_SPOTS[0])
    world.step(FUSE_SECONDS)
    world.step(0.1)
    expect(hider.score).toBe(FUSE_POINTS)
    Object.assign(hider, { x: 4.5, y: 1.5 })
    Object.assign(seeker, FUSE_SPOTS[0])
    world.step(FUSE_SECONDS / 2)
    expect(seeker.score).toBe(0)
    world.step(FUSE_SECONDS / 2)
    expect(seeker.score).toBe(FUSE_POINTS)
  })

  it('scores the winning team and keeps the score on the next round', () => {
    const { world, seeker, hider } = setup()
    aim(world, Math.PI)
    world.step(ROUND_SECONDS)
    expect(seeker.score).toBe(WIN_POINTS)
    expect(hider.score).toBe(0)
    world.start(1)
    expect(world.snapshotFor('hider').roster.map((p) => p.score)).toEqual([WIN_POINTS, 0])
  })

  it('scores the seeker who captures a hider', () => {
    const { world, seeker, hider } = setup()
    aim(world, 0)
    world.step(CATCH_SECONDS)
    expect(hider.role).toBe('seeker')
    expect(seeker.score).toBe(CAPTURE_POINTS + WIN_POINTS)
    expect(hider.score).toBe(WIN_POINTS)
  })

  const lobby = () => {
    const world = createWorld()
    ;['host', 'b', 'c'].forEach((id) => world.add(id, id))
    world.requestStart('host')
    return world
  }

  it('starts as soon as everybody has accepted', () => {
    const world = lobby()
    world.accept('b')
    world.step(0.1)
    expect(world.phase).toBe('lobby')
    world.accept('c')
    world.step(0.1)
    expect(world.phase).toBe('playing')
  })

  it('leaves out players who did not accept in time', () => {
    const world = lobby()
    world.accept('b')
    world.step(READY_CHECK_SECONDS)
    expect(world.phase).toBe('playing')
    expect(world.players.get('c')!.sittingOut).toBe(true)
    expect(world.snapshotFor('host').players.map((p) => p.id)).not.toContain('c')
  })

  it('cancels the start when the host is alone to accept', () => {
    const world = lobby()
    world.step(READY_CHECK_SECONDS)
    expect(world.phase).toBe('lobby')
    expect(world.snapshotFor('host').readyCheck).toBeNull()
  })

  it('lets any player ask for a round, the host then having to accept', () => {
    const world = createWorld()
    ;['host', 'b'].forEach((id) => world.add(id, id))
    world.requestStart('b')
    expect(world.snapshotFor('b').readyCheck?.accepted).toBe(true)
    expect(world.snapshotFor('host').readyCheck?.accepted).toBe(false)
  })
})
