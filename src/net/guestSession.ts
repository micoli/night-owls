import { GuestSession as PeerGuestSession } from '@micoli/p2p-game'
import type { GameProtocol } from './protocol'

export class GuestSession extends PeerGuestSession<GameProtocol> {}
