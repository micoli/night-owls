import type { GameMode, Input, Snapshot } from '../shared/types'

export type Message =
  | { type: 'host' }
  | { type: 'join'; name: string }
  | { type: 'input'; input: Input }
  | { type: 'start' }
  | { type: 'accept' }
  | { type: 'mode'; mode: GameMode }
  | { type: 'snapshot'; snapshot: Snapshot }

export interface TransportHandlers {
  message: (message: Message, from: string) => void
  peerJoin: (peerId: string) => void
  peerLeave: (peerId: string) => void
}

export interface Transport {
  listen: (handlers: TransportHandlers) => void
  send: (message: Message, target?: string) => void
  leave: () => void | Promise<void>
}
