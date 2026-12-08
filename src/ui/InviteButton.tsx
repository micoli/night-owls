import { useState, type MouseEvent, type ReactNode } from 'react'
import { useI18n } from '../i18n/language'
import { inviteUrl } from './invite'
import { InviteDialog } from './InviteDialog'

interface Props {
  code: string
  className?: string
  children?: ReactNode
}

export const InviteButton = ({ code, className = 'invite-button', children }: Props) => {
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
      <button className={className} title={t.invite} onClick={invite}>
        {children ?? `${code} ⧉`}
      </button>
      {open && <InviteDialog code={code} copied={copied} onClose={() => setOpen(false)} />}
    </>
  )
}
