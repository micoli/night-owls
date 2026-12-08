import { useState } from 'react'
import { GuestSession } from '../net/guestSession'
import { HostSession } from '../net/hostSession'
import type { Session } from '../net/session'
import { createSoloSession } from '../net/soloSession'
import { createTrysteroTransport } from '../net/trysteroTransport'
import { DebugGrid } from './DebugGrid'
import { GameScreen } from './GameScreen'
import { Home } from './Home'
import { isLocalHost } from './isLocalHost'
import { invitedCode, isAutoJoin, rememberCode } from './invite'
import { loadPlayerName } from './playerName'
import { useI18n } from '../i18n/language'

const debugPlayers = isLocalHost(location.hostname) ? Number(new URLSearchParams(location.search).get('debug')) : 0

interface Game {
  session: Session
  code: string
  solo?: boolean
  guestName?: string
}

const joinGame = (code: string, name: string): Game => ({
  code,
  guestName: name,
  session: new GuestSession(createTrysteroTransport(code), name),
})

const joinInvitedGame = () => {
  const code = invitedCode()
  if (!code || !isAutoJoin() || debugPlayers) return null
  return joinGame(code, loadPlayerName())
}

export const App = () => {
  const { t } = useI18n()
  const [game, setGame] = useState<Game | null>(joinInvitedGame)

  if (debugPlayers) return <DebugGrid count={Math.min(Math.max(debugPlayers, 2), 4)} />

  if (!game) {
    return (
      <Home
        onSolo={(name, role) => setGame({ code: t.solo, solo: true, session: createSoloSession(name, role) })}
        onCreate={(name, code) =>
          setGame({ code, session: new HostSession(createTrysteroTransport(code), name) })
        }
        onJoin={(name, code) => setGame(joinGame(code, name))}
      />
    )
  }

  const quit = () => {
    game.session.leave()
    if (!game.solo) rememberCode(game.code)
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
