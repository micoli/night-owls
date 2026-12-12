import { useI18n } from '../i18n/language'
import type { SessionState } from '../net/session'
import { useElapsed } from './useElapsed'

const ERRORS = { full: 'gameFull', replaced: 'replaced' } as const

export const SessionNotice = ({ error, awaySince }: Pick<SessionState, 'error' | 'awaySince'>) => {
  const { t } = useI18n()
  const elapsed = useElapsed(awaySince)

  if (!error) return null
  const message =
    error === 'hostAway' ? t.hostAway(elapsed) : error === 'hostLeft' ? t.hostLeft(elapsed) : t[ERRORS[error]]
  return (
    <div className="notices" role="status">
      <strong>{message}</strong>
    </div>
  )
}
