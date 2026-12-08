import { Bot } from '../shared/bot'
import type { Role } from '../shared/types'
import { GuestSession } from './guestSession'
import { HostSession } from './hostSession'
import { LocalHub } from './localHub'
import type { Session } from './session'

const BOT_COUNT = 3

const createBot = (hub: LocalHub, index: number): Session => {
  const session = new GuestSession(hub.connect(`bot-${index}`), `Bot ${index + 1}`)
  const bot = new Bot()
  let last = performance.now()
  session.subscribe((snapshot) => {
    const now = performance.now()
    const dt = (now - last) / 1000
    last = now
    if (snapshot.readyCheck && !snapshot.readyCheck.accepted) session.accept()
    session.sendInput(bot.think(snapshot, dt))
  })
  return session
}

export const createSoloSession = (name: string, role: Role): Session => {
  const hub = new LocalHub()
  const host = new HostSession(hub.connect('host'), name)
  host.world.chooseSeeker = (participants) =>
    role === 'seeker'
      ? participants.indexOf('host')
      : 1 + Math.floor(Math.random() * (participants.length - 1))
  const bots = Array.from({ length: BOT_COUNT }, (_, i) => createBot(hub, i))
  return {
    subscribe: (listener) => host.subscribe(listener),
    sendInput: (input) => host.sendInput(input),
    start: () => host.start(),
    accept: () => host.accept(),
    setMode: (mode) => host.setMode(mode),
    leave: () => [host, ...bots].forEach((session) => session.leave()),
  }
}
