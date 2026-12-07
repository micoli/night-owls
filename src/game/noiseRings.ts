import * as THREE from 'three'
import { NOISE_LIFETIME_SECONDS } from '../shared/config'
import type { Noise, NoiseKind } from '../shared/types'

const COLORS: Record<NoiseKind, number> = { seeker: 0xff5544, hider: 0x44ccff, fuse: 0xffcc44 }
const SCREEN_MARGIN = 0.85

// Sounds are drawn as expanding rings; off-screen ones stick to the screen edge to show direction.
export class NoiseRings {
  readonly group = new THREE.Group()
  private readonly geometry = new THREE.RingGeometry(0.8, 1, 32).rotateX(-Math.PI / 2)
  private readonly rings = new Map<number, THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>>()
  // Released rings are reused: disposing the last material would drop its shader.
  private readonly spares: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>[] = []
  private readonly raycaster = new THREE.Raycaster()
  private readonly ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

  sync(noises: Noise[], camera: THREE.Camera): void {
    const alive = new Set(noises.map((noise) => noise.id))
    this.rings.forEach((ring, id) => {
      if (alive.has(id)) return
      ring.visible = false
      this.spares.push(ring)
      this.rings.delete(id)
    })
    noises.forEach((noise) => {
      const ring = this.rings.get(noise.id) ?? this.create(noise)
      const life = noise.age / NOISE_LIFETIME_SECONDS
      ring.position.copy(this.onScreen(noise, camera))
      ring.scale.setScalar(0.3 + life)
      ring.material.opacity = 1 - life
    })
  }

  private create(noise: Noise) {
    const ring = this.spares.pop() ?? this.build()
    ring.visible = true
    ring.material.color.set(COLORS[noise.kind])
    this.rings.set(noise.id, ring)
    return ring
  }

  private build() {
    const material = new THREE.MeshBasicMaterial({ transparent: true, depthTest: false })
    const ring = new THREE.Mesh(this.geometry, material)
    ring.renderOrder = 1
    this.group.add(ring)
    return ring
  }

  private onScreen(noise: Noise, camera: THREE.Camera): THREE.Vector3 {
    const position = new THREE.Vector3(noise.x, 0, noise.y)
    const projected = position.clone().project(camera)
    const overflow = Math.max(Math.abs(projected.x), Math.abs(projected.y)) / SCREEN_MARGIN
    if (overflow <= 1) return position
    this.raycaster.setFromCamera(new THREE.Vector2(projected.x / overflow, projected.y / overflow), camera)
    return this.raycaster.ray.intersectPlane(this.ground, new THREE.Vector3()) ?? position
  }
}
