import type { Session as LibSession, SessionState as LibSessionState } from '@micoli/p2p-game'
import type { GameProtocol } from './protocol'

export type Session = LibSession<GameProtocol>
export type SessionState = LibSessionState<GameProtocol['snapshot']>
