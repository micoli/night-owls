import { saveNetDebug, useNetDebug } from '@micoli/p2p-game'
import { useI18n } from '../i18n/language'
import { useState, type FormEvent, type PointerEvent } from 'react'
import type { Role } from '../shared/types'
import { HowToPlay } from './HowToPlay'
import { CODE_LENGTH, invitedCode } from './invite'
import { isLocalHost } from './isLocalHost'
import { LanguageSwitch } from './LanguageSwitch'
import { createPlayerName, loadPlayerName, savePlayerName } from './playerName'
import './home.css'

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
// Long enough for any generated name.
const NAME_LENGTH = 32

const createCode = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(CODE_LENGTH)))
    .map((byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length])
    .join('')

const aimTorch = ({ currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) => {
  currentTarget.style.setProperty('--x', `${clientX}px`)
  currentTarget.style.setProperty('--y', `${clientY}px`)
}

interface Props {
  onSolo: (name: string, role: Role) => void
  onCreate: (name: string, code: string) => void
  onJoin: (name: string, code: string) => void
}

export const Home = ({ onSolo, onCreate, onJoin }: Props) => {
  const { t } = useI18n()
  const [savedName] = useState(loadPlayerName)
  const [name, setName] = useState(savedName)
  const [code, setCode] = useState(() => invitedCode() ?? '')
  const playerName = name.trim() || savedName
  const netDebug = useNetDebug()

  const rename = (value: string) => {
    setName(value)
    savePlayerName(value)
  }

  const join = (event: FormEvent) => {
    event.preventDefault()
    if (code.length !== CODE_LENGTH) return
    onJoin(playerName, code)
  }

  return (
    <main className="home" onPointerMove={aimTorch}>
      <LanguageSwitch />
      <header>
        <h1>
          {t.titleTop} <span>{t.titleBottom}</span>
        </h1>
        <p>{t.tagline}</p>
      </header>

      <section className="home-card">
        <div className="home-name">
          <label htmlFor="nickname">{t.nickname}</label>
          <div>
            <input
              id="nickname"
              value={name}
              placeholder={savedName}
              maxLength={NAME_LENGTH}
              onChange={(e) => rename(e.target.value)}
            />
            <button aria-label={t.newName} title={t.newName} onClick={() => rename(createPlayerName())}>
              ↻
            </button>
          </div>
        </div>
        <button className="start-button" onClick={() => onCreate(playerName, createCode())}>
          ▶ {t.createGame}
        </button>
        <span className="home-separator">{t.or}</span>
        <form onSubmit={join}>
          <input
            className="home-code"
            aria-label={t.gameCode}
            placeholder={t.code}
            autoComplete="off"
            value={code}
            maxLength={CODE_LENGTH}
            onChange={(e) => setCode(e.target.value.trim().toUpperCase())}
          />
          <button disabled={code.length !== CODE_LENGTH}>{t.join}</button>
        </form>
        <span className="home-separator">{t.soloTitle}</span>
        <div className="home-solo">
          <button className="hider" onClick={() => onSolo(playerName, 'hider')}>
            {t.soloHide}
          </button>
          <button className="seeker" onClick={() => onSolo(playerName, 'seeker')}>
            {t.soloSeek}
          </button>
        </div>
      </section>

      <HowToPlay />
      <label className="home-net-debug" title={t.netDebugHint}>
        <input type="checkbox" checked={netDebug} onChange={(e) => saveNetDebug(e.target.checked)} />
        {t.netDebug}
      </label>
      {isLocalHost(location.hostname) && <a href="?debug=3">{t.debugMode}</a>}
    </main>
  )
}
