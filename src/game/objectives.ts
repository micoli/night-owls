import * as THREE from 'three'
import { MAZES } from '../shared/mazes'
import type { Maze } from '../shared/map'
import type { Snapshot } from '../shared/types'
import { ExitDoor } from './exitDoor'
import { JailCell } from './jailCell'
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
    mesh: THREE.Mesh
    ring: ProgressRing
  }[]
  private readonly chargers: THREE.Mesh[]
  private maze: Maze | null = null
  private readonly exit = new ExitDoor()
  private readonly jail = new JailCell()

  constructor() {
    const fuseGeometry = new THREE.BoxGeometry(0.35, 0.7, 0.35)
    this.fuses = MAZES[0].fuseSpots.map(() => {
      const material = glowing(FUSE_IDLE)
      const mesh = new THREE.Mesh(fuseGeometry, material)
      const light = new THREE.PointLight(0xffcc44, 0, 3, 1)
      const ring = new ProgressRing()
      this.group.add(mesh, light, ring.group)
      return { material, light, mesh, ring }
    })

    const pad = new THREE.CylinderGeometry(0.4, 0.4, 0.06, 20)
    const chargerMaterial = glowing(0x2266cc)
    this.chargers = MAZES[0].chargers.map(() => new THREE.Mesh(pad, chargerMaterial))

    this.group.add(...this.chargers, this.exit.group, this.jail.group)
  }

  private place(maze: Maze): void {
    if (maze === this.maze) return
    this.maze = maze
    maze.fuseSpots.forEach(({ x, y }, index) => {
      const { mesh, light, ring } = this.fuses[index]
      mesh.position.set(x, 0.35, y)
      light.position.set(x, 1.2, y)
      ring.group.position.set(x, ring.group.position.y, y)
    })
    maze.chargers.forEach(({ x, y }, index) => this.chargers[index].position.set(x, 0.03, y))
    this.exit.place(maze)
  }

  sync(snapshot: Snapshot): void {
    this.place(MAZES[snapshot.mazeId])
    this.fuses.forEach(({ material, light, mesh, ring }, index) => {
      const fuse = snapshot.fuses[index]
      mesh.visible = !!fuse
      // Lights are dimmed rather than removed, which keeps their count stable.
      const progress = fuse?.progress ?? 0
      const done = progress >= 1
      paint(material, done ? FUSE_DONE : FUSE_IDLE)
      material.emissiveIntensity = 0.3 + progress
      light.color.set(done ? FUSE_DONE : 0xffcc44)
      light.intensity = progress * 3
      ring.set(progress, done ? FUSE_DONE : 0xffcc44)
    })
    const isHider = snapshot.roster.some((p) => p.id === snapshot.selfId && p.role === 'hider')
    this.exit.sync(snapshot.exitOpen, isHider)
    this.jail.sync(snapshot.jail)
  }
}
