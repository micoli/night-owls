import { CONE_HALF_ANGLE, CONE_RANGE, PLAYER_RADIUS } from './config'
import { MAP_WIDTH, isWall } from './map'
import type { Phase, Player, Snapshot } from './types'

const RAY_COUNT = 32
const RAY_STEP = 0.1
// A blocked move stops up to one tick short of the wall.
const TOUCH_REACH = PLAYER_RADIUS + 0.15

export class Discovery {
  private readonly cells = new Set<number>()
  private phase: Phase | null = null

  has(x: number, y: number): boolean {
    return this.cells.has(Math.floor(y) * MAP_WIDTH + Math.floor(x))
  }

  update(snapshot: Snapshot): void {
    if (snapshot.phase === 'playing' && this.phase !== 'playing') this.cells.clear()
    this.phase = snapshot.phase
    if (snapshot.phase !== 'playing') return
    const self = snapshot.players.find((p) => p.id === snapshot.selfId)
    if (!self) return
    this.reveal(self.x, self.y)
    this.touchWalls(self, snapshot.exitOpen)
    if (self.flashlight) this.castLight(self, snapshot.exitOpen)
  }

  private reveal(x: number, y: number): void {
    this.cells.add(Math.floor(y) * MAP_WIDTH + Math.floor(x))
  }

  private touchWalls({ x, y }: Player, exitOpen: boolean): void {
    const probes = [
      [x - TOUCH_REACH, y],
      [x + TOUCH_REACH, y],
      [x, y - TOUCH_REACH],
      [x, y + TOUCH_REACH],
    ]
    probes.filter(([px, py]) => isWall(px, py, exitOpen)).forEach(([px, py]) => this.reveal(px, py))
  }

  private castLight({ x, y, angle }: Player, exitOpen: boolean): void {
    for (let ray = 0; ray <= RAY_COUNT; ray++) {
      const direction = angle - CONE_HALF_ANGLE + (2 * CONE_HALF_ANGLE * ray) / RAY_COUNT
      for (let distance = 0; distance <= CONE_RANGE; distance += RAY_STEP) {
        const px = x + Math.cos(direction) * distance
        const py = y + Math.sin(direction) * distance
        this.reveal(px, py)
        if (isWall(px, py, exitOpen)) break
      }
    }
  }
}
