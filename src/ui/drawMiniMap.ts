import type { Discovery } from '../shared/discovery'
import { isWall } from '../shared/map'
import { MAZES } from '../shared/mazes'
import type { Snapshot } from '../shared/types'

export const MINIMAP_SIZE = 145

export const drawMiniMap = (
  context: CanvasRenderingContext2D,
  snapshot: Snapshot,
  discovery: Discovery,
) => {
  const maze = MAZES[snapshot.mazeId]
  // The map is rotated by 45° so that its directions match the isometric view.
  const CELL = (MINIMAP_SIZE * Math.SQRT2) / (maze.width + maze.height)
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
  context.translate((-maze.width * CELL) / 2, (-maze.height * CELL) / 2)

  for (let y = 0; y < maze.height; y++) {
    for (let x = 0; x < maze.width; x++) {
      if (!discovery.has(x, y)) continue
      context.fillStyle = isWall(maze, x, y) ? '#c4bce0' : '#5a5a78'
      context.fillRect(x * CELL, y * CELL, CELL, CELL)
    }
  }

  maze.chargers.filter(({ x, y }) => discovery.has(x, y)).forEach(({ x, y }) => dot(x, y, '#3b82f6'))
  snapshot.fuses
    .filter(({ x, y }) => discovery.has(x, y))
    .forEach(({ x, y, progress }) => dot(x, y, progress >= 1 ? '#55ff77' : '#ffcc44'))
  if (snapshot.jail) {
    // Everyone knows where the jail is.
    context.strokeStyle = '#ff8833'
    context.lineWidth = 2
    context.strokeRect((snapshot.jail.x - 0.7) * CELL, (snapshot.jail.y - 0.7) * CELL, CELL * 1.4, CELL * 1.4)
  }
  const isHider = snapshot.roster.some((p) => p.id === snapshot.selfId && p.role === 'hider')
  // Hiders see an open exit even if never discovered.
  if (snapshot.exitOpen && isHider) {
    context.fillStyle = '#55ff77'
    maze.exit.forEach(({ x, y }) => context.fillRect(x * CELL, y * CELL, CELL, CELL))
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
