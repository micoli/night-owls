import { useEffect, useState } from 'react'
import { GuestSession } from '../net/guestSession'
import { HostSession } from '../net/hostSession'
import { LocalHub } from '../net/localHub'
import type { Session } from '../net/session'
import { DebugToolbar } from './DebugToolbar'
import { GameScreen } from './GameScreen'

const createGame = (count: number) => {
  const hub = new LocalHub()
  const host = new HostSession(hub.connect('host'), { name: 'P1', token: 'p1' })
  const guests = Array.from(
    { length: count - 1 },
    (_, i) => new GuestSession(hub.connect(`guest-${i}`), { name: `P${i + 2}`, token: `p${i + 2}` }),
  )
  return { hub, host, sessions: [host, ...guests] as Session[] }
}

export const DebugGrid = ({ count }: { count: number }) => {
  const [game, setGame] = useState<ReturnType<typeof createGame> | null>(null)
  const [active, setActive] = useState(0)
  const [daylight, setDaylight] = useState(false)
  const [revealAll, setRevealAll] = useState(false)
  const [latency, setLatency] = useState(0)

  useEffect(() => {
    const next = createGame(count)
    setGame(next)
    return () => next.sessions.forEach((session) => session.leave())
  }, [count])

  useEffect(() => {
    const select = (event: KeyboardEvent) => {
      const index = Number(event.code.replace(/^(Digit|Numpad)/, '')) - 1
      if (index >= 0 && index < count) setActive(index)
    }
    window.addEventListener('keydown', select)
    return () => window.removeEventListener('keydown', select)
  }, [count])

  useEffect(() => {
    if (!game) return
    game.host.world.revealAll = revealAll
    game.hub.latencyMs = latency
  }, [game, revealAll, latency])

  if (!game) return null

  return (
    <main className="debug">
      <DebugToolbar
        daylight={daylight}
        revealAll={revealAll}
        latency={latency}
        onDaylight={setDaylight}
        onRevealAll={setRevealAll}
        onLatency={setLatency}
      />
      <div className="grid">
        {game.sessions.map((session, index) => (
          <GameScreen
            key={index}
            session={session}
            code="DEBUG"
            active={index === active}
            daylight={daylight}
            onFocus={() => setActive(index)}
          />
        ))}
      </div>
    </main>
  )
}
