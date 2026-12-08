import { useState } from 'react'
import { GuestSession } from '../net/guestSession'
import { HostSession } from '../net/hostSession'
import type { Session } from '../net/session'
import { createSoloSession } from '../net/soloSession'
import { createTrysteroTransport } from '../net/trysteroTransport'
import { DebugGrid } from './DebugGrid'
import { GameScreen } from './GameScreen'
import { Home } from './Home'
import { useI18n } from '../i18n/language'

const debugPlayers = Number(new URLSearchParams(location.search).get('debug'))

export const App = () => {
  const { t } = useI18n()
  const [game, setGame] = useState<{ session: Session; code: string; solo?: boolean; guestName?: string } | null>(null)

  if (debugPlayers) return <DebugGrid count={Math.min(Math.max(debugPlayers, 2), 4)} />

  if (!game) {
    return (
      <Home
        onSolo={(name, role) => setGame({ code: t.solo, solo: true, session: createSoloSession(name, role) })}
        onCreate={(name, code) =>
          setGame({ code, session: new HostSession(createTrysteroTransport(code), name) })
        }
        onJoin={(name, code) =>
          setGame({ code, guestName: name, session: new GuestSession(createTrysteroTransport(code), name) })
        }
      />
    )
  }

  const quit = () => {
    game.session.leave()
    setGame(null)
  }

  const { code, guestName } = game

  const hostSameCode = async () => {
    // The room must be fully left before it can be joined again.
    await game.session.leave()
    setGame({ code, session: new HostSession(createTrysteroTransport(code), guestName!) })
  }

  return (
    <main className="fullscreen">
      <GameScreen
        session={game.session}
        code={code}
        active
        shareable={!game.solo}
        onQuit={quit}
        onHost={guestName ? hostSameCode : undefined}
      />
    </main>
  )
}
