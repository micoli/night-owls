import type { Discovery } from '../shared/discovery'
import { CHARGERS, EXIT_CELLS, MAP_HEIGHT, MAP_WIDTH, isWall } from '../shared/map'
import type { Snapshot } from '../shared/types'

const CELL = 6
// The map is rotated by 45° so that its directions match the isometric view.
export const MINIMAP_SIZE = Math.ceil(((MAP_WIDTH + MAP_HEIGHT) * CELL) / Math.SQRT2)

export const drawMiniMap = (
  context: CanvasRenderingContext2D,
  snapshot: Snapshot,
  discovery: Discovery,
) => {
  const dot = (x: number, y: number, color: string) => {
    context.fillStyle = color
    context.beginPath()
    context.arc(x * CELL, y * CELL, CELL * 0.45, 0, Math.PI * 2)
    context.fill()
  }

  context.resetTransform()
  context.clearRect(0, 0, MINIMAP_SIZE, MINIMAP_SIZE)
  context.translate(MINIMAP_SIZE / 2, MINIMAP_SIZE / 2)
  context.rotate(Math.PI / 4)
  context.translate((-MAP_WIDTH * CELL) / 2, (-MAP_HEIGHT * CELL) / 2)

  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      if (!discovery.has(x, y)) continue
      context.fillStyle = isWall(x, y) ? '#c4bce0' : '#5a5a78'
      context.fillRect(x * CELL, y * CELL, CELL, CELL)
    }
  }

  CHARGERS.filter(({ x, y }) => discovery.has(x, y)).forEach(({ x, y }) => dot(x, y, '#3b82f6'))
  snapshot.fuses
    .filter(({ x, y }) => discovery.has(x, y))
    .forEach(({ x, y, progress }) => dot(x, y, progress >= 1 ? '#55ff77' : '#ffcc44'))
  const isHider = snapshot.roster.some((p) => p.id === snapshot.selfId && p.role === 'hider')
  // Hiders see an open exit even if never discovered.
  if (snapshot.exitOpen && isHider) {
    context.fillStyle = '#55ff77'
    EXIT_CELLS.forEach(({ x, y }) => context.fillRect(x * CELL, y * CELL, CELL, CELL))
  }

  const self = snapshot.players.find((p) => p.id === snapshot.selfId)
  if (!self) return
  dot(self.x, self.y, '#ffffff')
  context.strokeStyle = '#ffffff'
  context.lineWidth = 2
  context.beginPath()
  context.moveTo(self.x * CELL, self.y * CELL)
  context.lineTo((self.x + Math.cos(self.angle)) * CELL, (self.y + Math.sin(self.angle)) * CELL)
  context.stroke()
}
