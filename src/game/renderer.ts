import * as THREE from 'three'
import { MAP_HEIGHT, MAP_WIDTH, isExit, isWall } from '../shared/map'
import type { Player, Snapshot } from '../shared/types'
import { WALL_COLOR, WALL_HEIGHT } from './dimensions'
import { NoiseRings } from './noiseRings'
import { Objectives } from './objectives'
import { PlayerMesh } from './playerMesh'

const VIEW_SIZE = 11
const OVERVIEW_SIZE = 20
const OVERVIEW_WIDTH = 25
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
  private readonly focus = new THREE.Vector3(MAP_WIDTH / 2, 0, MAP_HEIGHT / 2)
  private readonly objectives = new Objectives()
  private readonly noiseRings = new NoiseRings()
  private readonly resizeObserver: ResizeObserver
  private snapshot: Snapshot | null = null

  constructor(private readonly container: HTMLElement) {
    this.renderer.shadowMap.enabled = true
    container.appendChild(this.renderer.domElement)
    this.scene.background = new THREE.Color(0x020205)
    this.sun.position.set(3, 10, 6)
    this.scene.add(this.ambient, this.sun, this.objectives.group, this.noiseRings.group)
    this.buildMap()
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(container)
    this.resize()
    this.renderer.setAnimationLoop(() => this.render())
  }

  update(snapshot: Snapshot): void {
    this.snapshot = snapshot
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
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(MAP_WIDTH, MAP_HEIGHT),
      new THREE.MeshStandardMaterial({ color: 0x4a4a55 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.set(MAP_WIDTH / 2, 0, MAP_HEIGHT / 2)
    floor.receiveShadow = true
    this.scene.add(floor)

    const geometry = new THREE.BoxGeometry(1, WALL_HEIGHT, 1)
    const material = new THREE.MeshStandardMaterial({ color: WALL_COLOR })
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        if (!isWall(x, y) || isExit(x, y)) continue
        const wall = new THREE.Mesh(geometry, material)
        wall.position.set(x + 0.5, WALL_HEIGHT / 2, y + 0.5)
        wall.castShadow = true
        wall.receiveShadow = true
        this.scene.add(wall)
      }
    }
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.container
    if (!clientWidth || !clientHeight) return
    const aspect = clientWidth / clientHeight
    const size = this.daylight ? Math.max(OVERVIEW_SIZE, OVERVIEW_WIDTH / aspect) : VIEW_SIZE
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
      if (player) return mesh.apply(player, id === selfId)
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
    const target = this.daylight || !self ? { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 } : self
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
