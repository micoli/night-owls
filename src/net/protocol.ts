import type { Arrival, Protocol } from '@micoli/p2p-game'
import type { Action, Input, Snapshot } from '../shared/types'
import type { WorldSave } from '../shared/world'

export interface GameProtocol extends Protocol {
  arrival: Arrival
  snapshot: Snapshot
  input: Input
  action: Action
  save: WorldSave
}
