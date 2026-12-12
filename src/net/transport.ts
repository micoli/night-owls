import type {
  Message as LibMessage,
  Replica as LibReplica,
  Transport as LibTransport,
  TransportHandlers as LibTransportHandlers,
} from '@micoli/p2p-game'
import type { GameProtocol } from './protocol'

export type Message = LibMessage<GameProtocol>
export type Replica = LibReplica<GameProtocol>
export type Transport = LibTransport<GameProtocol>
export type TransportHandlers = LibTransportHandlers<GameProtocol>
