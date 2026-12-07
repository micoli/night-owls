import { useI18n } from '../i18n/language'

export const StunNotice = ({ seconds }: { seconds: number }) => {
  const { t } = useI18n()

  return (
    <strong className="stun-notice" role="status">
      {t.stunned(Math.ceil(seconds))}
    </strong>
  )
}
