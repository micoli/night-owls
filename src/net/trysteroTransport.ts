import { joinRoom } from 'trystero'
import type { Message, Transport } from './transport'

const APP_ID = 'mgames-dark-hide-and-seek'

export const createTrysteroTransport = (code: string): Transport => {
  const room = joinRoom({ appId: APP_ID }, code)
  const action = room.makeAction<any>('game')

  return {
    listen: (handlers) => {
      action.onMessage((message: Message, { peerId }) => handlers.message(message, peerId))
      room.onPeerJoin(({ peerId }) => handlers.peerJoin(peerId))
      room.onPeerLeave(({ peerId }) => handlers.peerLeave(peerId))
    },
    send: (message, target) => {
      void action.send(message, { target })
    },
    leave: () => {
      void room.leave()
    },
  }
}
