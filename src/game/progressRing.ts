import * as THREE from 'three'
import { FUSE_RADIUS } from '../shared/config'
import { WALL_HEIGHT } from './dimensions'

const STEPS = 48
const WIDTH = 0.14
const HEIGHT = WALL_HEIGHT * 1.1

const arc = (fraction: number) =>
  new THREE.RingGeometry(FUSE_RADIUS - WIDTH, FUSE_RADIUS, STEPS, 1, 0, fraction * Math.PI * 2).rotateX(
    -Math.PI / 2,
  )

const arcs = Array.from({ length: STEPS + 1 }, (_, step) => arc(step / STEPS))

export class ProgressRing {
  readonly group = new THREE.Group()
  private readonly material = new THREE.MeshBasicMaterial({ color: 0xffcc44 })
  private readonly fill = new THREE.Mesh(arcs[0], this.material)
  private readonly track = new THREE.Mesh(
    arcs[STEPS],
    new THREE.MeshBasicMaterial({ color: 0xffcc44, transparent: true, opacity: 0.15 }),
  )

  constructor(x: number, z: number) {
    this.fill.position.y = 0.01
    this.group.add(this.track, this.fill)
    this.group.position.set(x, HEIGHT, z)
  }

  set(progress: number, color: number): void {
    this.track.visible = progress > 0
    this.fill.visible = progress > 0
    this.fill.geometry = arcs[Math.round(progress * STEPS)]
    this.material.color.set(color)
  }
}
