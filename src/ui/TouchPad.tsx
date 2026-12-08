import { useState, type PointerEvent } from 'react'
import type { Stick } from '../game/stickInput'
import { useI18n } from '../i18n/language'

const CENTER: Stick = { x: 0, y: 0 }

export const TouchPad = ({ onChange }: { onChange: (stick: Stick) => void }) => {
  const { t } = useI18n()
  const [stick, setStick] = useState(CENTER)

  const apply = (next: Stick) => {
    setStick(next)
    onChange(next)
  }

  const follow = ({ currentTarget, clientX, clientY }: PointerEvent<HTMLDivElement>) => {
    const { left, top, width } = currentTarget.getBoundingClientRect()
    const radius = width / 2
    const x = (clientX - left - radius) / radius
    const y = (clientY - top - radius) / radius
    const length = Math.max(1, Math.hypot(x, y))
    apply({ x: x / length, y: y / length })
  }

  const grab = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    follow(event)
  }

  return (
    <div
      className="touch-pad"
      role="application"
      aria-label={t.movePad}
      onPointerDown={grab}
      onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && follow(event)}
      onLostPointerCapture={() => apply(CENTER)}
    >
      <div style={{ left: `${50 + stick.x * 35}%`, top: `${50 + stick.y * 35}%` }} />
    </div>
  )
}
