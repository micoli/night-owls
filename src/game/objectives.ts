import * as THREE from 'three'
import { CHARGERS, FUSE_SPOTS } from '../shared/map'
import type { Snapshot } from '../shared/types'
import { ExitDoor } from './exitDoor'
import { ProgressRing } from './progressRing'

const FUSE_IDLE = 0x886622
const FUSE_DONE = 0x55ff77

const glowing = (color: number) =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6 })

const paint = (material: THREE.MeshStandardMaterial, color: number) => {
  material.color.set(color)
  material.emissive.set(color)
}

export class Objectives {
  readonly group = new THREE.Group()
  private readonly fuses: {
    material: THREE.MeshStandardMaterial
    light: THREE.PointLight
    ring: ProgressRing
  }[]
  private readonly exit = new ExitDoor()

  constructor() {
    const fuseGeometry = new THREE.BoxGeometry(0.35, 0.7, 0.35)
    this.fuses = FUSE_SPOTS.map((spot) => {
      const material = glowing(FUSE_IDLE)
      const mesh = new THREE.Mesh(fuseGeometry, material)
      mesh.position.set(spot.x, 0.35, spot.y)
      const light = new THREE.PointLight(0xffcc44, 0, 3, 1)
      light.position.set(spot.x, 1.2, spot.y)
      const ring = new ProgressRing(spot.x, spot.y)
      this.group.add(mesh, light, ring.group)
      return { material, light, ring }
    })

    const pad = new THREE.CylinderGeometry(0.4, 0.4, 0.06, 20)
    const chargerMaterial = glowing(0x2266cc)
    CHARGERS.forEach((spot) => {
      const mesh = new THREE.Mesh(pad, chargerMaterial)
      mesh.position.set(spot.x, 0.03, spot.y)
      this.group.add(mesh)
    })

    this.group.add(this.exit.group)
  }

  sync(snapshot: Snapshot): void {
    snapshot.fuses.forEach(({ progress }, index) => {
      const { material, light, ring } = this.fuses[index]
      const done = progress >= 1
      paint(material, done ? FUSE_DONE : FUSE_IDLE)
      material.emissiveIntensity = 0.3 + progress
      light.color.set(done ? FUSE_DONE : 0xffcc44)
      light.intensity = progress * 3
      ring.set(progress, done ? FUSE_DONE : 0xffcc44)
    })
    const isHider = snapshot.roster.some((p) => p.id === snapshot.selfId && p.role === 'hider')
    this.exit.sync(snapshot.exitOpen, isHider)
  }
}
