import * as THREE from 'three'
import { isExit, isWall, type Maze } from '../shared/map'
import { MAZES } from '../shared/mazes'
import type { Player, Snapshot } from '../shared/types'
import { WALL_COLOR, WALL_HEIGHT } from './dimensions'
import { NoiseRings } from './noiseRings'
import { Objectives } from './objectives'
import { PlayerMesh } from './playerMesh'

const VIEW_SIZE = 11
// Screen units needed per map cell (width + height) to fit the whole map in isometric view.
const OVERVIEW_HEIGHT_PER_CELL = 0.59
const OVERVIEW_WIDTH_PER_CELL = 0.74
const NIGHT_AMBIENT = 0.08
const CAMERA_OFFSET = new THREE.Vector3(14, 14, 14)

export class GameRenderer {
  private readonly renderer = new THREE.WebGLRenderer({ antialias: true })
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.OrthographicCamera()
  private readonly ambient = new THREE.AmbientLight(0x8899ff, NIGHT_AMBIENT)
  private readonly sun = new THREE.DirectionalLight(0xffffff, 0)
  private daylight = false
  private readonly meshes = new Map<string, PlayerMesh>()
  private readonly focus = new THREE.Vector3(MAZES[0].width / 2, 0, MAZES[0].height / 2)
  private maze = MAZES[0]
  private readonly map = new THREE.Group()
  private readonly wallGeometry = new THREE.BoxGeometry(1, WALL_HEIGHT, 1)
  private readonly wallMaterial = new THREE.MeshStandardMaterial({ color: WALL_COLOR })
  private readonly floor = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x4a4a55 }),
  )
  private readonly objectives = new Objectives()
  private readonly noiseRings = new NoiseRings()
  private readonly resizeObserver: ResizeObserver
  private snapshot: Snapshot | null = null

  constructor(private readonly container: HTMLElement) {
    this.renderer.shadowMap.enabled = true
    container.appendChild(this.renderer.domElement)
    this.scene.background = new THREE.Color(0x020205)
    this.sun.position.set(3, 10, 6)
    this.scene.add(this.ambient, this.sun, this.objectives.group, this.noiseRings.group, this.map)
    this.floor.receiveShadow = true
    this.buildMap()
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(container)
    this.resize()
    this.renderer.setAnimationLoop(() => this.render())
  }

  update(snapshot: Snapshot): void {
    this.snapshot = snapshot
    const maze = MAZES[snapshot.mazeId]
    if (maze === this.maze) return
    this.maze = maze
    this.buildMap()
    this.resize()
  }

  setDaylight(enabled: boolean): void {
    this.daylight = enabled
    this.ambient.intensity = enabled ? 0.8 : NIGHT_AMBIENT
    this.sun.intensity = enabled ? 2 : 0
    this.resize()
  }

  dispose(): void {
    this.resizeObserver.disconnect()
    this.renderer.setAnimationLoop(null)
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
  }

  private self(): Player | undefined {
    return this.snapshot?.players.find((p) => p.id === this.snapshot?.selfId)
  }

  private buildMap(): void {
    const { width, height } = this.maze
    this.map.clear()
    this.floor.scale.set(width, 1, height)
    this.floor.position.set(width / 2, 0, height / 2)
    this.map.add(this.floor)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (!isWall(this.maze, x, y) || isExit(this.maze, x, y)) continue
        const wall = new THREE.Mesh(this.wallGeometry, this.wallMaterial)
        wall.position.set(x + 0.5, WALL_HEIGHT / 2, y + 0.5)
        wall.castShadow = true
        wall.receiveShadow = true
        this.map.add(wall)
      }
    }
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.container
    if (!clientWidth || !clientHeight) return
    const aspect = clientWidth / clientHeight
    const cells = this.maze.width + this.maze.height
    const overview = cells * Math.max(OVERVIEW_HEIGHT_PER_CELL, OVERVIEW_WIDTH_PER_CELL / aspect)
    const size = this.daylight ? overview : VIEW_SIZE
    this.renderer.setSize(clientWidth, clientHeight)
    Object.assign(this.camera, {
      left: (-size * aspect) / 2,
      right: (size * aspect) / 2,
      top: size / 2,
      bottom: -size / 2,
    })
    this.camera.updateProjectionMatrix()
  }

  // One mesh per player of the roster, visible or not, so that the light count only changes on join.
  private syncMeshes(): void {
    if (!this.snapshot) return
    const { roster, players, glows, selfId } = this.snapshot
    const known = new Set(roster.map((p) => p.id))
    this.meshes.forEach((mesh, id) => {
      if (known.has(id)) return
      this.scene.remove(mesh.group)
      mesh.dispose()
      this.meshes.delete(id)
    })
    roster.forEach(({ id }) => {
      const mesh = this.meshes.get(id) ?? this.addMesh(id)
      const player = players.find((p) => p.id === id)
      if (player) return mesh.apply(this.maze, player, id === selfId)
      const glow = glows.find((g) => g.id === id)
      if (glow) return mesh.glimpse(glow)
      mesh.hide()
    })
  }

  private addMesh(id: string): PlayerMesh {
    const mesh = new PlayerMesh()
    this.meshes.set(id, mesh)
    this.scene.add(mesh.group)
    return mesh
  }

  private render(): void {
    this.syncMeshes()
    const self = this.self()
    const target = this.daylight || !self ? { x: this.maze.width / 2, y: this.maze.height / 2 } : self
    this.focus.lerp(new THREE.Vector3(target.x, 0, target.y), 0.2)
    this.camera.position.copy(this.focus).add(CAMERA_OFFSET)
    this.camera.lookAt(this.focus)
    this.camera.updateMatrixWorld()
    if (this.snapshot) {
      this.objectives.sync(this.snapshot)
      this.noiseRings.sync(this.snapshot.noises, this.camera)
    }
    this.renderer.render(this.scene, this.camera)
  }
}
