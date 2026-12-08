import { useI18n } from '../i18n/language'

export const ConnectingNotice = ({ code }: { code: string }) => {
  const { t } = useI18n()

  return (
    <div className="notices" role="status">
      <strong>{t.connecting(code)}</strong>
    </div>
  )
}
