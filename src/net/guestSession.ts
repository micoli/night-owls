import type { GameMode, Input, Snapshot } from '../shared/types'
import type { Session } from './session'
import type { Transport } from './transport'

export class GuestSession implements Session {
  private hostId: string | null = null
  private readonly listeners = new Set<(snapshot: Snapshot) => void>()

  constructor(
    private readonly transport: Transport,
    name: string,
  ) {
    transport.listen({
      peerJoin: () => {},
      peerLeave: (peerId) => {
        if (peerId === this.hostId) this.hostId = null
      },
      message: (message, from) => {
        if (message.type === 'host') {
          this.hostId = from
          return transport.send({ type: 'join', name }, from)
        }
        if (message.type !== 'snapshot' || from !== this.hostId) return
        this.listeners.forEach((listener) => listener(message.snapshot))
      },
    })
  }

  subscribe(listener: (snapshot: Snapshot) => void) {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }

  sendInput(input: Input): void {
    if (!this.hostId) return
    this.transport.send({ type: 'input', input }, this.hostId)
  }

  start(): void {
    if (!this.hostId) return
    this.transport.send({ type: 'start' }, this.hostId)
  }

  accept(): void {
    if (!this.hostId) return
    this.transport.send({ type: 'accept' }, this.hostId)
  }

  setMode(mode: GameMode): void {
    if (!this.hostId) return
    this.transport.send({ type: 'mode', mode }, this.hostId)
  }

  leave() {
    return this.transport.leave()
  }
}
