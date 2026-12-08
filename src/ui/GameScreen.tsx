import { useEffect, useRef, useState } from 'react'
import { onFlashlightToggle, readKeyboard } from '../game/keyboard'
import { GameRenderer } from '../game/renderer'
import type { Session } from '../net/session'
import type { Snapshot } from '../shared/types'
import { ConnectingNotice } from './ConnectingNotice'
import { Countdown } from './Countdown'
import { ExposureGauge } from './ExposureGauge'
import { GameNotFound } from './GameNotFound'
import { Hud } from './Hud'
import { MazeName } from './MazeName'
import { MiniMap } from './MiniMap'
import { Notices } from './Notices'
import { QuitButton } from './QuitButton'
import { ReadyCheck } from './ReadyCheck'
import { ResultScreen } from './ResultScreen'
import { StartButton } from './StartButton'

const INPUT_MS = 50

interface Props {
  session: Session
  code: string
  active: boolean
  daylight?: boolean
  shareable?: boolean
  onQuit?: () => void
  onHost?: () => void
  onFocus?: () => void
}

export const GameScreen = ({ session, code, active, daylight = false, shareable, onQuit, onHost, onFocus }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<GameRenderer>(null)
  const activeRef = useRef(active)
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  activeRef.current = active
  const self = snapshot?.players.find((p) => p.id === snapshot.selfId)
  const role = self?.role ?? 'hider'
  const exposure = snapshot?.phase === 'playing' ? (self?.exposure ?? 0) : 0

  useEffect(() => {
    const renderer = new GameRenderer(containerRef.current!)
    rendererRef.current = renderer
    const unsubscribe = session.subscribe((next) => {
      renderer.update(next)
      setSnapshot(next)
    })
    let flashlight = true
    const stopToggle = onFlashlightToggle(() => {
      if (activeRef.current) flashlight = !flashlight
    })
    const timer = setInterval(() => {
      const keys = activeRef.current ? readKeyboard() : { turn: 0, thrust: 0, sneak: false }
      session.sendInput({ ...keys, flashlight })
    }, INPUT_MS)
    return () => {
      clearInterval(timer)
      stopToggle()
      unsubscribe()
      renderer.dispose()
    }
  }, [session])

  useEffect(() => rendererRef.current?.setDaylight(daylight), [daylight])

  return (
    <section className={active ? 'screen active' : 'screen'}>
      <div
        className="viewport"
        ref={containerRef}
        onPointerEnter={onFocus}
      />
      {onQuit && <QuitButton onQuit={onQuit} />}
      {snapshot && <MiniMap snapshot={snapshot} />}
      {!!snapshot?.countdown && <Countdown seconds={snapshot.countdown} />}
      {exposure > 0 && <ExposureGauge exposure={exposure} />}
      <div className={`role-frame ${role}`} />
      {snapshot ? <Notices snapshot={snapshot} /> : <ConnectingNotice code={code} />}
      {snapshot?.phase === 'playing' && <MazeName mazeId={snapshot.mazeId} />}
      <Hud snapshot={snapshot} code={code} shareable={shareable} />
      {!snapshot && onHost && <GameNotFound code={code} onCreate={onHost} onBack={onQuit} />}
      {snapshot?.readyCheck && (
        <ReadyCheck {...snapshot.readyCheck} onAccept={() => session.accept()} />
      )}
      {snapshot?.winner && !snapshot.readyCheck && (
        <ResultScreen
          snapshot={snapshot}
          winner={snapshot.winner}
          onRestart={() => session.start()}
        />
      )}
      {snapshot?.phase === 'lobby' && !snapshot.readyCheck && (
        <StartButton players={snapshot.roster.length} onStart={() => session.start()} />
      )}
    </section>
  )
}
