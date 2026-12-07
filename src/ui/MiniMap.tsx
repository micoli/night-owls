import { useI18n } from '../i18n/language'
import { useEffect, useRef, useState } from 'react'
import { Discovery } from '../shared/discovery'
import type { Snapshot } from '../shared/types'
import { MINIMAP_SIZE, drawMiniMap } from './drawMiniMap'

export const MiniMap = ({ snapshot }: { snapshot: Snapshot }) => {
  const { t } = useI18n()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [discovery] = useState(() => new Discovery())

  useEffect(() => {
    discovery.update(snapshot)
    drawMiniMap(canvasRef.current!.getContext('2d')!, snapshot, discovery)
  }, [snapshot, discovery])

  return (
    <canvas
      ref={canvasRef}
      className="minimap"
      width={MINIMAP_SIZE}
      height={MINIMAP_SIZE}
      aria-label={t.minimap}
    />
  )
}
