import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Snapshot } from '../shared/types'
import { GameSession, type Persist } from './gameSession'
import { GuestSession } from './guestSession'
import { HostSession } from './hostSession'
import { LocalHub } from './localHub'
import { createSoloSession } from './soloSession'

const ticks = new Set<() => void>()

vi.mock('@micoli/p2p-game/replicaPacking', () => ({
  packReplica: async (replica: unknown) => JSON.stringify(replica),
  unpackReplica: async (packed: string) => JSON.parse(packed),
}))

vi.mock('@micoli/p2p-game/ticker', () => ({
  startTicker: (_: number, onTick: () => void) => {
    ticks.add(onTick)
    return () => void ticks.delete(onTick)
  },
}))

// A bit over one tick of the host, so the send rate lets an update through at each one.
const TICK_MS = 34

const run = (count = 3) => {
  for (let i = 0; i < count; i++) {
    vi.advanceTimersByTime(TICK_MS)
    ticks.forEach((tick) => tick())
    vi.runAllTimers()
  }
}

const connect = () => {
  const hub = new LocalHub()
  const host = new HostSession(hub.connect('host'), { name: 'Host', token: 'host' })
  const guest = new GuestSession(hub.connect('guest'), { name: 'Guest', token: 'guest' })
  const received: Snapshot[] = []
  guest.subscribe(({ snapshot, error }) => snapshot && !error && received.push(snapshot))
  run()
  return { host, guest, received }
}

beforeEach(() => vi.useFakeTimers())

afterEach(() => {
  ticks.clear()
  vi.useRealTimers()
})

describe('sessions', () => {
  it('adds a joining guest and sends it its own snapshots', () => {
    const { received } = connect()

    expect(received.at(-1)!.selfId).toBe('player-1')
    expect(received.at(-1)!.roster.map((p) => p.name)).toEqual(['Host', 'Guest'])
  })

  it('starts a round requested by a guest once the others accept', () => {
    const { host, guest, received } = connect()

    guest.act({ kind: 'start' })
    run()
    expect(received.at(-1)!.phase).toBe('lobby')

    host.act({ kind: 'accept' })
    run()

    expect(received.at(-1)!.phase).toBe('playing')
  })

  it('removes a guest who leaves', () => {
    const { host, guest } = connect()

    guest.leave()
    run()

    expect([...host.world.players.keys()]).toEqual(['host'])
  })

  it('stops sending snapshots once the host leaves', () => {
    const { host, received } = connect()
    const count = received.length

    host.leave()
    run()

    expect(received).toHaveLength(count)
  })

  it.each(['hider', 'seeker'] as const)('gives the solo player the %s role', (role) => {
    const session = createSoloSession('Me', role)
    let last: Snapshot | undefined
    session.subscribe(({ snapshot }) => (last = snapshot ?? last))
    run()

    session.act({ kind: 'start' })
    run()

    expect(last!.roster).toHaveLength(4)
    expect(last!.roster.find((p) => p.id === last!.selfId)!.role).toBe(role)
    session.leave()
    expect(ticks.size).toBe(0)
  })

  it('saves the game on the host and lets a resumed host find its world back', async () => {
    const hub = new LocalHub()
    const saved: Parameters<Persist>[] = []
    const host = GameSession.host(hub.connect('host'), { name: 'Host', token: 'h' }, (...args) => void saved.push(args))
    const guest = new GuestSession(hub.connect('guest'), { name: 'Guest', token: 'g' })
    let last: Snapshot | null = null
    guest.subscribe(({ snapshot }) => (last = snapshot ?? last))
    run()
    host.act({ kind: 'mode', mode: 'prison' })
    run(8)

    const [replica, selfId] = saved.at(-1)!
    host.leave()
    const hub2 = new LocalHub()
    const resumed = GameSession.resume(hub2.connect('host'), { name: 'Host', token: 'h' }, { replica, selfId, savedAt: Date.now() })
    let own: Snapshot | null = null
    resumed.subscribe(({ snapshot }) => (own = snapshot))
    run()

    expect(last!.mode).toBe('prison')
    expect(own!.mode).toBe('prison')
    expect(own!.roster.map((p) => p.name)).toEqual(['Host', 'Guest'])
  })
})
