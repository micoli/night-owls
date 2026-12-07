import { describe, expect, it } from 'vitest'
import { Bot } from './bot'
import { FUSE_SPOTS, SPAWNS, isWall } from './map'
import { move } from './movement'
import { nextWaypoint, type Point } from './path'
import { World } from './world'

const DT = 1 / 30

const seededRandom = () => {
  let seed = 1
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647
}

const play = (seekerIndex: number, botIds: string[], seconds: number, hiderSpawn = SPAWNS[1]) => {
  const world = new World()
  world.add('seeker', 'A')
  world.add('hider', 'B')
  world.start(seekerIndex)
  Object.assign(world.players.get('hider')!, hiderSpawn)
  const bots = botIds.map((id) => ({ id, bot: new Bot(seededRandom()) }))
  for (let time = 0; time < seconds && world.phase === 'playing'; time += DT) {
    bots.forEach(({ id, bot }) => world.setInput(id, bot.think(world.snapshotFor(id), DT)))
    world.step(DT)
  }
  return world
}

describe('nextWaypoint', () => {
  it('leads between any two landmarks without getting stuck', () => {
    const landmarks: Point[] = [...SPAWNS, ...FUSE_SPOTS]
    landmarks.forEach((from) =>
      landmarks.forEach((goal) => {
        let position = { ...from }
        for (let step = 0; step < 600; step++) {
          const waypoint = nextWaypoint(position, goal, isWall)
          const length = Math.hypot(waypoint.x - position.x, waypoint.y - position.y)
          if (length < 0.01) break
          const pace = Math.min(0.1, length) / length
          position = move(position.x, position.y, (waypoint.x - position.x) * pace, (waypoint.y - position.y) * pace)
        }
        expect(Math.hypot(goal.x - position.x, goal.y - position.y)).toBeLessThan(0.1)
      }),
    )
  })
})

describe('Bot', () => {
  it('escapes as a hider when nobody hunts it', () => {
    const world = play(0, ['hider'], 120)
    expect(world.winner).toBe('hider')
  })

  it('explores and escapes from every spawn without getting stuck', () => {
    SPAWNS.slice(1).forEach((spawn) => expect(play(0, ['hider'], 180, spawn).winner).toBe('hider'))
  })

  it('catches an idle hider as a seeker', () => {
    const world = play(0, ['seeker'], 180)
    expect(world.players.get('hider')!.role).toBe('seeker')
  })
})
