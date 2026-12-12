import { Bot } from '../shared/bot'
import type { Role } from '../shared/types'
import { GuestSession } from './guestSession'
import { HostSession } from './hostSession'
import { LocalHub } from './localHub'
import type { Session } from './session'

const BOT_COUNT = 3

const createBot = (hub: LocalHub, index: number): GuestSession => {
  const session = new GuestSession(hub.connect(`bot-${index}`), { name: `Bot ${index + 1}`, token: `bot-${index}` })
  const bot = new Bot()
  let last = performance.now()
  session.subscribe(({ snapshot }) => {
    if (!snapshot) return
    const now = performance.now()
    const dt = (now - last) / 1000
    last = now
    if (snapshot.readyCheck && !snapshot.readyCheck.accepted) session.act({ kind: 'accept' })
    session.sendInput(bot.think(snapshot, dt))
  })
  return session
}

export const createSoloSession = (name: string, role: Role): Session => {
  const hub = new LocalHub()
  const host = new HostSession(hub.connect('host'), { name, token: 'solo' })
  host.world.hostMigration = false
  host.world.chooseSeeker = (participants) =>
    role === 'seeker'
      ? participants.indexOf('host')
      : 1 + Math.floor(Math.random() * (participants.length - 1))
  const bots = Array.from({ length: BOT_COUNT }, (_, i) => createBot(hub, i))
  return {
    subscribe: (listener) => host.subscribe(listener),
    subscribeVoice: (listener) => host.subscribeVoice(listener),
    sendInput: (input) => host.sendInput(input),
    act: (action) => host.act(action),
    leave: () => [host, ...bots].forEach((session) => session.leave()),
  }
}
