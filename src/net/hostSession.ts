import { HostSession as PeerHostSession, type HostStart } from '@micoli/p2p-game'
import type { GameProtocol } from './protocol'
import type { Transport } from './transport'
import { worldGames, type WorldGame } from './worldGame'

export type { HostStart }

export class HostSession extends PeerHostSession<GameProtocol, WorldGame> {
  constructor(transport: Transport, start: HostStart<GameProtocol>) {
    super(transport, start, {}, worldGames)
  }

  get world() {
    return this.game.world
  }
}
