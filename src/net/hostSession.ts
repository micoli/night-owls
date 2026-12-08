import type { GameMode, Input, Snapshot } from '../shared/types'
import { World } from '../shared/world'
import type { Session } from './session'
import { startTicker } from './ticker'
import type { Transport } from './transport'

const HOST_ID = 'host'
const TICK_MS = 1000 / 30
const MAX_STEP_SECONDS = 0.1

export class HostSession implements Session {
  readonly world = new World()
  private readonly guests = new Set<string>()
  private readonly listeners = new Set<(snapshot: Snapshot) => void>()
  private readonly stopTicker: () => void
  private last = performance.now()

  constructor(
    private readonly transport: Transport,
    name: string,
  ) {
    this.world.add(HOST_ID, name)
    transport.listen({
      peerJoin: (peerId) => transport.send({ type: 'host' }, peerId),
      peerLeave: (peerId) => {
        this.guests.delete(peerId)
        this.world.remove(peerId)
      },
      message: (message, from) => {
        if (message.type === 'input') return this.world.setInput(from, message.input)
        if (message.type === 'start') return this.world.requestStart(from)
        if (message.type === 'accept') return this.world.accept(from)
        if (message.type === 'mode') return this.world.setMode(message.mode)
        if (message.type !== 'join') return
        this.world.add(from, message.name)
        this.guests.add(from)
      },
    })
    this.stopTicker = startTicker(TICK_MS, () => this.tick())
  }

  subscribe(listener: (snapshot: Snapshot) => void) {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }

  sendInput(input: Input): void {
    this.world.setInput(HOST_ID, input)
  }

  start(): void {
    this.world.requestStart(HOST_ID)
  }

  accept(): void {
    this.world.accept(HOST_ID)
  }

  setMode(mode: GameMode): void {
    this.world.setMode(mode)
  }

  leave() {
    this.stopTicker()
    return this.transport.leave()
  }

  private tick(): void {
    const now = performance.now()
    this.world.step(Math.min((now - this.last) / 1000, MAX_STEP_SECONDS))
    this.last = now
    this.guests.forEach((id) =>
      this.transport.send({ type: 'snapshot', snapshot: this.world.snapshotFor(id) }, id),
    )
    const own = this.world.snapshotFor(HOST_ID)
    this.listeners.forEach((listener) => listener(own))
  }
}
