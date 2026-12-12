import { NetOverlay, useNetDebug } from '@micoli/p2p-game'
import { useEffect, useState } from 'react'
import { useI18n } from '../i18n/language'
import { GameSession, type Persist } from '../net/gameSession'
import { loadSavedGame, savedGames, type SavedGame } from '../net/savedGame'
import type { Session } from '../net/session'
import { createSoloSession } from '../net/soloSession'
import { createTrysteroTransport } from '../net/trysteroTransport'
import type { Snapshot } from '../shared/types'
import { DebugGrid } from './DebugGrid'
import { GameScreen } from './GameScreen'
import { Home } from './Home'
import { isLocalHost } from './isLocalHost'
import { invitedCode, isAutoJoin, rememberCode } from './invite'
import { loadPlayerName } from './playerName'
import { loadPlayerToken } from './playerToken'
import { ResumePrompt } from './ResumePrompt'

const debugPlayers = isLocalHost(location.hostname) ? Number(new URLSearchParams(location.search).get('debug')) : 0

interface Game {
  session: Session
  code: string
  solo?: boolean
  hosting?: boolean
  guestName?: string
}

const namesOf = (snapshot: Snapshot) => Object.fromEntries(snapshot.roster.map((player) => [player.id, player.name]))

const play = (code: string, name: string, mode: 'host' | 'join' | SavedGame): Game => {
  const transport = createTrysteroTransport(code)
  const arrival = { name, token: loadPlayerToken(code) }
  const persist: Persist = (replica, selfId) => void savedGames.save(code, { replica, selfId, savedAt: Date.now() })
  const session =
    mode === 'join'
      ? GameSession.join(transport, arrival)
      : mode === 'host'
        ? GameSession.host(transport, arrival, persist)
        : GameSession.resume(transport, arrival, mode, persist)
  return { code, session, hosting: mode !== 'join', guestName: name }
}

const hostGame = (code: string, name: string): Game => {
  void savedGames.clear(code)
  return play(code, name, 'host')
}

const joinInvitedGame = () => {
  const code = invitedCode()
  if (!code || !isAutoJoin() || debugPlayers) return null
  return play(code, loadPlayerName(), 'join')
}

export const App = () => {
  const { t } = useI18n()
  const [game, setGame] = useState<Game | null>(joinInvitedGame)
  const [resumable, setResumable] = useState<SavedGame | null>(null)
  const netDebug = useNetDebug()
  const netLabels = { title: t.netOverlayTitle, none: t.netNone, direct: t.netDirect, relayed: t.netRelayed, hops: t.netHops }

  useEffect(() => {
    setResumable(null)
    if (!game || game.solo || game.hosting) return
    let current = true
    void loadSavedGame(savedGames, game.code).then((saved) => current && setResumable(saved))
    return () => {
      current = false
    }
  }, [game])

  if (debugPlayers) return <DebugGrid count={Math.min(Math.max(debugPlayers, 2), 4)} />

  if (!game) {
    return (
      <Home
        onSolo={(name, role) => setGame({ code: t.solo, solo: true, session: createSoloSession(name, role) })}
        onCreate={(name, code) => setGame(hostGame(code, name))}
        onJoin={(name, code) => setGame(play(code, name, 'join'))}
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
    setGame(hostGame(code, guestName!))
  }

  const resume = async (saved: SavedGame) => {
    await game.session.leave()
    setGame(play(code, loadPlayerName(), saved))
  }

  const discard = () => {
    void savedGames.clear(code)
    setResumable(null)
  }

  const canHost = !game.solo && !game.hosting && !resumable

  return (
    <main className="fullscreen">
      <GameScreen
        session={game.session}
        code={code}
        active
        shareable={!game.solo}
        onQuit={quit}
        onHost={canHost ? hostSameCode : undefined}
      />
      {netDebug && <NetOverlay session={game.session} namesOf={namesOf} labels={netLabels} />}
      {resumable && !game.hosting && (
        <ResumePrompt session={game.session} onResume={() => resume(resumable)} onDiscard={discard} />
      )}
    </main>
  )
}
