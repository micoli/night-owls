import { useI18n } from '../i18n/language'
import { GAME_MODES } from '../shared/modes'
import type { GameMode } from '../shared/types'

export const ModeSwitch = ({ mode, onChange }: { mode: GameMode; onChange: (mode: GameMode) => void }) => {
  const { t } = useI18n()

  return (
    <div className="mode-switch" role="group" aria-label={t.gameMode}>
      <div>
        {GAME_MODES.map((option) => (
          <button
            key={option}
            aria-pressed={option === mode}
            onClick={(event) => {
              // A focused button would be triggered again by the flashlight key.
              event.currentTarget.blur()
              onChange(option)
            }}
          >
            {t.modes[option].name}
          </button>
        ))}
      </div>
      <small>{t.modes[mode].hint}</small>
    </div>
  )
}
