import { useState } from 'react'
import { GuestSession } from '../net/guestSession'
import { HostSession } from '../net/hostSession'
import type { Session } from '../net/session'
import { createTrysteroTransport } from '../net/trysteroTransport'
import { DebugGrid } from './DebugGrid'
import { GameScreen } from './GameScreen'
import { Menu } from './Menu'

const debugPlayers = Number(new URLSearchParams(location.search).get('debug'))

export const App = () => {
  const [game, setGame] = useState<{ session: Session; code: string } | null>(null)

  if (debugPlayers) return <DebugGrid count={Math.min(Math.max(debugPlayers, 2), 4)} />

  if (!game) {
    return (
      <Menu
        onCreate={(name, code) =>
          setGame({ code, session: new HostSession(createTrysteroTransport(code), name) })
        }
        onJoin={(name, code) =>
          setGame({ code, session: new GuestSession(createTrysteroTransport(code), name) })
        }
      />
    )
  }

  const quit = () => {
    game.session.leave()
    setGame(null)
  }

  return (
    <main className="fullscreen">
      <GameScreen session={game.session} code={game.code} active onQuit={quit} />
    </main>
  )
}
