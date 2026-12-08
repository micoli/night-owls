import { describe, expect, it } from 'vitest'
import { Bot } from './bot'
import { isWall } from './map'
import { MAZES } from './mazes'
import { move } from './movement'
import { nextWaypoint, type Point } from './path'
import { World } from './world'

const DT = 1 / 30
const SPAWNS = MAZES[0].spawns

const seededRandom = () => {
  let seed = 1
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647
}

// Inside the wall corner, an idle seeker neither sees nor scares the hider.
const OUT_OF_THE_WAY = { x: 0.5, y: 0.5 }

const play = (seekerIndex: number, botIds: string[], seconds: number, hiderSpawn?: { x: number; y: number }, mazeId = 0) => {
  const world = new World()
  world.chooseMaze = () => mazeId
  world.add('seeker', 'A')
  world.add('hider', 'B')
  world.start(seekerIndex)
  if (hiderSpawn) Object.assign(world.players.get('hider')!, hiderSpawn)
  if (!botIds.includes('seeker')) Object.assign(world.players.get('seeker')!, OUT_OF_THE_WAY)
  const bots = botIds.map((id) => ({ id, bot: new Bot(seededRandom()) }))
  for (let time = 0; time < seconds && world.phase === 'playing'; time += DT) {
    bots.forEach(({ id, bot }) => world.setInput(id, bot.think(world.snapshotFor(id), DT)))
    world.step(DT)
  }
  return world
}

describe('nextWaypoint', () => {
  it('leads between any two landmarks of every maze without getting stuck', () => {
    MAZES.forEach((maze) => {
      const isBlocked = (x: number, y: number) => isWall(maze, x, y)
      const [from, ...goals] = [...maze.spawns, ...maze.fuseSpots, ...maze.chargers]
      let position = { ...from }
      goals.forEach((goal) => {
        for (let step = 0; step < 1500; step++) {
          const waypoint = nextWaypoint(maze, position, goal, isBlocked)
          const length = Math.hypot(waypoint.x - position.x, waypoint.y - position.y)
          if (length < 0.01) break
          const pace = Math.min(0.1, length) / length
          position = move(maze, position.x, position.y, (waypoint.x - position.x) * pace, (waypoint.y - position.y) * pace)
        }
        expect(Math.hypot(goal.x - position.x, goal.y - position.y), maze.name.en).toBeLessThan(0.1)
      })
    })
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

  it('escapes from every maze within a round', () => {
    const failed = MAZES.filter((_, id) => play(0, ['hider'], 180, undefined, id).winner !== 'hider')
    expect(failed.map((maze) => maze.name.en)).toEqual([])
  })

  it('hunts an idle player without teams', () => {
    const world = new World()
    world.chooseMaze = () => 0
    world.add('bot', 'A')
    world.add('target', 'B')
    world.setMode('freeForAll')
    world.start()
    Object.assign(world.players.get('bot')!, { x: 1.5, y: 1.5 })
    Object.assign(world.players.get('target')!, { x: 5.5, y: 1.5 })
    const bot = new Bot(seededRandom())
    for (let time = 0; time < 10; time += DT) {
      world.setInput('bot', bot.think(world.snapshotFor('bot'), DT))
      world.step(DT)
    }
    expect(world.players.get('bot')!.score).toBeGreaterThan(0)
  })

  it('catches an idle hider as a seeker', () => {
    const world = play(0, ['seeker'], 180)
    expect(world.players.get('hider')!.role).toBe('seeker')
  })
})
