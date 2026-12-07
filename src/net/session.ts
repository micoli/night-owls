import type { Input, Snapshot } from '../shared/types'

export interface Session {
  subscribe: (listener: (snapshot: Snapshot) => void) => () => void
  sendInput: (input: Input) => void
  start: () => void
  accept: () => void
  leave: () => void | Promise<void>
}
