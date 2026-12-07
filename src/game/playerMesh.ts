import * as THREE from 'three'
import { HALO_RANGE } from '../shared/config'
import type { Maze } from '../shared/map'
import type { Glow, Player } from '../shared/types'
import { BODY_RADIUS } from './dimensions'
import { createEyes } from './eyes'
import { createFlashlight } from './flashlight'
import { createHeadingMarker } from './headingMarker'

const COLORS = { seeker: 0xff5544, hider: 0x44ccff }
const SMOOTHING = 0.35
const HALO_INTENSITY = 1.2

export class PlayerMesh {
  readonly group = new THREE.Group()
  private readonly material = new THREE.MeshStandardMaterial()
  private readonly geometry = new THREE.CapsuleGeometry(BODY_RADIUS, 0.52)
  private readonly heading = createHeadingMarker()
  private readonly eyes = createEyes()
  private readonly flashlight = createFlashlight()
  private readonly halo = new THREE.PointLight(0x8899cc, 0, HALO_RANGE * 1.5, 1)
  private readonly body = new THREE.Mesh(this.geometry, this.material)
  private present = false

  constructor() {
    this.body.position.y = 0.5
    this.halo.position.y = 1.5
    this.group.add(this.body, this.eyes.group, this.heading.group, this.flashlight.group, this.halo)
    this.hide()
  }

  hide(): void {
    this.present = false
    this.showModel(false)
    this.flashlight.hide()
    this.halo.intensity = 0
  }

  glimpse({ x, y, angle }: Glow): void {
    this.hide()
    this.group.position.set(x, 0, y)
    this.flashlight.glow(angle)
  }

  apply(maze: Maze, player: Player, isSelf: boolean): void {
    const target = new THREE.Vector3(player.x, 0, player.y)
    this.group.position.lerp(target, this.present ? SMOOTHING : 1)
    this.present = true
    this.showModel(true)
    this.material.color.set(COLORS[player.role])
    this.material.emissive.set(COLORS[player.role])
    this.material.emissiveIntensity = Math.min(1, 0.15 + player.exposure)
    this.orient(maze, player)
    this.halo.intensity = isSelf ? HALO_INTENSITY : 0
  }

  dispose(): void {
    this.geometry.dispose()
    this.material.dispose()
    this.heading.dispose()
    this.eyes.dispose()
    this.flashlight.dispose()
    this.halo.dispose()
  }

  private showModel(visible: boolean): void {
    this.body.visible = visible
    this.eyes.group.visible = visible
    this.heading.group.visible = visible
  }

  private orient(maze: Maze, player: Player): void {
    this.heading.group.rotation.y = -player.angle
    this.eyes.group.rotation.y = -player.angle
    this.flashlight.update(maze, player)
  }
}
