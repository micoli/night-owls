import { useI18n } from '../i18n/language'

export const FlashlightButton = ({ on, onToggle }: { on: boolean; onToggle: () => void }) => {
  const { t } = useI18n()

  return (
    // Pointer down rather than click, which a second finger does not trigger while the pad is held.
    <button className="flashlight-button" aria-label={t.flashlight} aria-pressed={on} onPointerDown={onToggle}>
      🔦
    </button>
  )
}
