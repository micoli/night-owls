import { useI18n } from '../i18n/language'

export const QuitButton = ({ onQuit }: { onQuit: () => void }) => {
  const { t } = useI18n()

  return (
    <button className="quit-button" onClick={onQuit}>
      ✕ {t.quit}
    </button>
  )
}
