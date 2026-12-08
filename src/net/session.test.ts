import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Snapshot } from '../shared/types'
import { GuestSession } from './guestSession'
import { HostSession } from './hostSession'
import { LocalHub } from './localHub'
import { createSoloSession } from './soloSession'

const ticks = new Set<() => void>()

vi.mock('./ticker', () => ({
  startTicker: (_: number, onTick: () => void) => {
    ticks.add(onTick)
    return () => void ticks.delete(onTick)
  },
}))

const run = (count = 3) => {
  for (let i = 0; i < count; i++) {
    ticks.forEach((tick) => tick())
    vi.runAllTimers()
  }
}

const connect = () => {
  const hub = new LocalHub()
  const host = new HostSession(hub.connect('host'), 'Host')
  const guest = new GuestSession(hub.connect('guest'), 'Guest')
  const received: Snapshot[] = []
  guest.subscribe((snapshot) => received.push(snapshot))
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

    expect(received.at(-1)!.selfId).toBe('guest')
    expect(received.at(-1)!.roster.map((p) => p.name)).toEqual(['Host', 'Guest'])
  })

  it('starts a round requested by a guest once the others accept', () => {
    const { host, guest, received } = connect()

    guest.start()
    run()
    expect(received.at(-1)!.phase).toBe('lobby')

    host.accept()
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
    session.subscribe((snapshot) => (last = snapshot))
    run()

    session.start()
    run()

    expect(last!.roster).toHaveLength(4)
    expect(last!.roster.find((p) => p.id === last!.selfId)!.role).toBe(role)
    session.leave()
    expect(ticks.size).toBe(0)
  })
})
