import * as THREE from 'three'
import { JAIL_RADIUS } from '../shared/config'
import type { Snapshot } from '../shared/types'
import { WALL_HEIGHT } from './dimensions'
import { ProgressRing } from './progressRing'

const COLOR = 0xff8833
const RESCUE_COLOR = 0x55ff77
const POSTS = 10

export class JailCell {
  readonly group = new THREE.Group()
  private readonly ring = new ProgressRing()

  constructor() {
    const material = new THREE.MeshStandardMaterial({ color: COLOR, emissive: COLOR, emissiveIntensity: 0.4 })
    const post = new THREE.CylinderGeometry(0.03, 0.03, WALL_HEIGHT * 0.6, 6).translate(0, WALL_HEIGHT * 0.3, 0)
    const posts = Array.from({ length: POSTS }, (_, i) => {
      const mesh = new THREE.Mesh(post, material)
      const angle = (i / POSTS) * Math.PI * 2
      mesh.position.set(Math.cos(angle) * 0.6, 0, Math.sin(angle) * 0.6)
      return mesh
    })
    const floor = new THREE.Mesh(
      new THREE.RingGeometry(JAIL_RADIUS - 0.08, JAIL_RADIUS, 48).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: COLOR, transparent: true, opacity: 0.4 }),
    )
    floor.position.y = 0.02
    this.group.add(...posts, floor, this.ring.group)
  }

  sync(jail: Snapshot['jail']): void {
    this.group.visible = !!jail
    if (!jail) return
    this.group.position.set(jail.x, 0, jail.y)
    this.ring.set(jail.progress, RESCUE_COLOR)
  }
}
