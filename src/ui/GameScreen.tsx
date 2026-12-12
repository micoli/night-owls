import { useEffect, useRef, useState } from 'react'
import { onFlashlightToggle, onFlashPress, readKeyboard } from '../game/keyboard'
import { GameRenderer } from '../game/renderer'
import { isPushed, stickInput, type Stick } from '../game/stickInput'
import type { Session, SessionState } from '../net/session'
import { canFlash } from '../shared/flash'
import type { Snapshot } from '../shared/types'
import { ConnectingNotice } from './ConnectingNotice'
import { Countdown } from './Countdown'
import { ExposureGauge } from './ExposureGauge'
import { FlashButton } from './FlashButton'
import { FlashlightButton } from './FlashlightButton'
import { FlashOverlay } from './FlashOverlay'
import { GameNotFound } from './GameNotFound'
import { Hud } from './Hud'
import { MazeName } from './MazeName'
import { MiniMap } from './MiniMap'
import { Notices } from './Notices'
import { QuitButton } from './QuitButton'
import { ReadyCheck } from './ReadyCheck'
import { ResultScreen } from './ResultScreen'
import { SessionNotice } from './SessionNotice'
import { StartButton } from './StartButton'
import { TouchPad } from './TouchPad'
import { useTouchDevice } from './useTouchDevice'

const INPUT_MS = 50
const CENTER: Stick = { x: 0, y: 0 }
const STILL = { turn: 0, thrust: 0, sneak: false }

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
  const stickRef = useRef<Stick>(CENTER)
  const flashlightRef = useRef(false)
  const flashRef = useRef(false)
  const [flashlight, setFlashlight] = useState(false)
  const isTouch = useTouchDevice()
  const [state, setState] = useState<SessionState | null>(null)
  const snapshot = state?.snapshot ?? null
  activeRef.current = active
  const self = snapshot?.players.find((p) => p.id === snapshot.selfId)
  const role = self?.role ?? 'hider'
  const exposure = snapshot?.phase === 'playing' ? (self?.exposure ?? 0) : 0

  const switchFlashlight = (on: boolean) => {
    flashlightRef.current = on
    setFlashlight(on)
  }
  const toggleFlashlight = () => switchFlashlight(!flashlightRef.current)

  useEffect(() => {
    const renderer = new GameRenderer(containerRef.current!)
    rendererRef.current = renderer
    let angle = 0
    let phase: Snapshot['phase'] | null = null
    const unsubscribe = session.subscribe((next) => {
      setState(next)
      const { snapshot } = next
      if (!snapshot) return
      angle = snapshot.players.find((p) => p.id === snapshot.selfId)?.angle ?? angle
      if (snapshot.phase === 'playing' && phase !== 'playing') switchFlashlight(false)
      phase = snapshot.phase
      renderer.update(snapshot)
    })
    const stopToggle = onFlashlightToggle(() => {
      if (activeRef.current) toggleFlashlight()
    })
    const stopFlash = onFlashPress(() => {
      if (activeRef.current) flashRef.current = true
    })
    const timer = setInterval(() => {
      const keys = activeRef.current ? readKeyboard() : CENTER
      const stick = isPushed(stickRef.current) ? stickRef.current : keys
      const movement = isPushed(stick) ? stickInput(stick, angle) : STILL
      session.sendInput({ ...movement, flashlight: flashlightRef.current, flash: flashRef.current })
      flashRef.current = false
    }, INPUT_MS)
    return () => {
      clearInterval(timer)
      stopToggle()
      stopFlash()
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
      {snapshot?.phase === 'playing' && self && <FlashOverlay player={self} />}
      <div className={`role-frame ${role}`} />
      {snapshot && <Notices snapshot={snapshot} />}
      {state?.error && <SessionNotice error={state.error} awaySince={state.awaySince} />}
      {!snapshot && !state?.error && <ConnectingNotice code={code} />}
      {snapshot?.phase === 'playing' && <MazeName mazeId={snapshot.mazeId} />}
      <Hud snapshot={snapshot} code={code} shareable={shareable} />
      {isTouch && snapshot && (
        <>
          <TouchPad onChange={(stick) => (stickRef.current = stick)} />
          <FlashlightButton on={flashlight} onToggle={toggleFlashlight} />
          {snapshot.mode === 'armedPrey' && self?.role === 'hider' && (
            <FlashButton ready={canFlash(self)} onFlash={() => (flashRef.current = true)} />
          )}
        </>
      )}
      {!snapshot && !state?.error && onHost && <GameNotFound code={code} onCreate={onHost} onBack={onQuit} />}
      {snapshot?.readyCheck && (
        <ReadyCheck {...snapshot.readyCheck} mode={snapshot.mode} onAccept={() => session.act({ kind: 'accept' })} />
      )}
      {snapshot?.winner && !snapshot.readyCheck && (
        <ResultScreen
          snapshot={snapshot}
          winner={snapshot.winner}
          onRestart={() => session.act({ kind: 'start' })}
          onMode={(mode) => session.act({ kind: 'mode', mode })}
        />
      )}
      {snapshot?.phase === 'lobby' && !snapshot.readyCheck && (
        <StartButton
          players={snapshot.roster.length}
          shareCode={shareable ? code : undefined}
          onStart={() => session.act({ kind: 'start' })}
          mode={snapshot.mode}
          onMode={(mode) => session.act({ kind: 'mode', mode })}
        />
      )}
    </section>
  )
}
