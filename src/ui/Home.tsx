import { useI18n } from '../i18n/language'
import { useState, type FormEvent, type PointerEvent } from 'react'
import { HowToPlay } from './HowToPlay'
import { LanguageSwitch } from './LanguageSwitch'
import './home.css'

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6

const createCode = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(CODE_LENGTH)))
    .map((byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length])
    .join('')

const aimTorch = ({ currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) => {
  currentTarget.style.setProperty('--x', `${clientX}px`)
  currentTarget.style.setProperty('--y', `${clientY}px`)
}

interface Props {
  onCreate: (name: string, code: string) => void
  onJoin: (name: string, code: string) => void
}

export const Home = ({ onCreate, onJoin }: Props) => {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const playerName = name.trim() || t.defaultName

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
        <label>
          {t.nickname}
          <input value={name} placeholder={t.defaultName} maxLength={16} onChange={(e) => setName(e.target.value)} />
        </label>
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
      </section>

      <HowToPlay />
      <a href="?debug=3">{t.debugMode}</a>
    </main>
  )
}
