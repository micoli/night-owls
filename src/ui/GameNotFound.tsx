import { useEffect, useState } from 'react'
import { useI18n } from '../i18n/language'

// Without a server a missing game cannot be proven, only assumed after a while.
const SEARCH_MS = 5_000

interface Props {
  code: string
  onCreate: () => void
  onBack?: () => void
}

export const GameNotFound = ({ code, onCreate, onBack }: Props) => {
  const { t } = useI18n()
  const [isExpired, setExpired] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setExpired(true), SEARCH_MS)
    return () => clearTimeout(timer)
  }, [])

  if (!isExpired) return null

  return (
    <div className="result-overlay">
      <div className="result-card" role="status">
        <h2>{t.gameNotFound}</h2>
        <p>{t.gameNotFoundHint(code)}</p>
        <button className="start-button" onClick={onCreate}>
          ▶ {t.createWithCode}
        </button>
        {onBack && <button onClick={onBack}>{t.back}</button>}
      </div>
    </div>
  )
}
