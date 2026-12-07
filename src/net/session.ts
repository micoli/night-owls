import type { Input, Snapshot } from '../shared/types'

export interface Session {
  readonly isHost: boolean
  subscribe: (listener: (snapshot: Snapshot) => void) => () => void
  sendInput: (input: Input) => void
  start: () => void
  accept: () => void
  leave: () => void
}
