import * as THREE from 'three'
import { SAFE_ZONE_RADIUS } from '../shared/config'
import type { Maze } from '../shared/map'
import { exitInward, safeZoneCenter } from '../shared/safeZone'
import { WALL_COLOR, WALL_HEIGHT } from './dimensions'

const OPEN_COLOR = 0x55ff77
const OPEN_HEIGHT_RATIO = 0.01
const SMOOTHING = 0.08

export class ExitDoor {
  readonly group = new THREE.Group()
  private readonly material = new THREE.MeshStandardMaterial({ emissive: OPEN_COLOR })
  private readonly light = new THREE.PointLight(OPEN_COLOR, 0, 4, 1)
  private readonly panels: THREE.Mesh[]
  private readonly zone = new THREE.Mesh(
    new THREE.CircleGeometry(SAFE_ZONE_RADIUS, 48, Math.PI, Math.PI).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: OPEN_COLOR, transparent: true, opacity: 0.15 }),
  )
  private ratio = 1

  constructor() {
    const geometry = new THREE.BoxGeometry(1, WALL_HEIGHT, 1).translate(0, WALL_HEIGHT / 2, 0)
    this.panels = [0, 1].map(() => {
      const panel = new THREE.Mesh(geometry, this.material)
      panel.castShadow = true
      panel.receiveShadow = true
      return panel
    })
    this.group.add(...this.panels, this.light, this.zone)
  }

  place(maze: Maze): void {
    maze.exit.forEach(({ x, y }, index) => this.panels[index].position.set(x + 0.5, 0, y + 0.5))
    const inward = exitInward(maze)
    const center = safeZoneCenter(maze)
    this.light.position.set(center.x - inward.x * 0.2, 1, center.y - inward.y * 0.2)
    this.zone.rotation.y = Math.atan2(inward.x, inward.y)
    this.zone.position.set(center.x, 0.015, center.y)
    this.ratio = 1
  }

  sync(open: boolean, highlighted: boolean): void {
    // Closed, the door looks like any wall; only hiders see the exit highlighted.
    const glows = open && highlighted
    this.material.color.set(glows ? OPEN_COLOR : WALL_COLOR)
    this.material.emissiveIntensity = glows ? 0.5 : 0
    this.light.intensity = glows ? 4 : 0
    this.zone.visible = glows
    this.ratio += ((open ? OPEN_HEIGHT_RATIO : 1) - this.ratio) * SMOOTHING
    this.panels.forEach((panel) => {
      panel.scale.y = this.ratio
      panel.visible = highlighted || this.ratio > OPEN_HEIGHT_RATIO * 5
    })
  }
}
