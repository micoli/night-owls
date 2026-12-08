import { useI18n } from '../i18n/language'

export const FlashButton = ({ ready, onFlash }: { ready: boolean; onFlash: () => void }) => {
  const { t } = useI18n()

  return (
    // Pointer down rather than click, which a second finger does not trigger while the pad is held.
    <button className="flash-button" aria-label={t.flash} disabled={!ready} onPointerDown={onFlash}>
      ⚡
    </button>
  )
}
