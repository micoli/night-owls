import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/language'
import type { Session } from '../net/session'

// Finding a peer through the signaling relays can take a few seconds; offering to resume too early could start a second host.
export const HOST_SEARCH_MS = 8_000

interface Props {
  session: Session
  onResume: () => void
  onDiscard: () => void
}

export const ResumePrompt = ({ session, onResume, onDiscard }: Props) => {
  const { t } = useI18n()
  const [searched, setSearched] = useState(false)
  const discard = useRef(onDiscard)
  discard.current = onDiscard

  useEffect(() => {
    const timer = setTimeout(() => setSearched(true), HOST_SEARCH_MS)
    const unsubscribe = session.subscribe(({ snapshot }) => {
      if (!snapshot) return
      clearTimeout(timer)
      discard.current()
    })
    return () => {
      clearTimeout(timer)
      unsubscribe()
    }
  }, [session])

  if (!searched) return null

  return (
    <div className="result-overlay">
      <div className="result-card" role="status">
        <p>{t.resumePrompt}</p>
        <button className="start-button" onClick={onResume}>
          ▶ {t.resumeGame}
        </button>
        <button onClick={onDiscard}>{t.discardSave}</button>
      </div>
    </div>
  )
}
