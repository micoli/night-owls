import { useState, type MouseEvent } from 'react'
import { useI18n } from '../i18n/language'
import { inviteUrl } from './invite'
import { InviteDialog } from './InviteDialog'

export const InviteButton = ({ code }: { code: string }) => {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const invite = ({ currentTarget }: MouseEvent<HTMLButtonElement>) => {
    // A focused button would be triggered again by the flashlight key.
    currentTarget.blur()
    setOpen(true)
    setCopied(false)
    navigator.clipboard?.writeText(inviteUrl(code)).then(
      () => setCopied(true),
      () => setCopied(false),
    )
  }

  return (
    <>
      <button className="invite-button" title={t.invite} onClick={invite}>
        {code} ⧉
      </button>
      {open && <InviteDialog code={code} copied={copied} onClose={() => setOpen(false)} />}
    </>
  )
}
