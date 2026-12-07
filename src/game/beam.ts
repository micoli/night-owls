import * as THREE from 'three'
import { CONE_HALF_ANGLE } from '../shared/config'
import { isWall, type Maze } from '../shared/map'
import type { Player } from '../shared/types'

const LENGTH = 1.6
const OPACITY = 0.35
const SEGMENTS = 24
const STEP = 0.05

// A spot light only shows on surfaces; this cone makes the beam visible right from the lens.
export const createBeam = (color: number) => {
  const geometry = new THREE.ConeGeometry(
    Math.tan(CONE_HALF_ANGLE) * LENGTH,
    LENGTH,
    SEGMENTS,
    1,
    true,
  )
    .rotateZ(Math.PI / 2)
    .translate(LENGTH / 2, 0, 0)

  const base = new THREE.Color(color)
  const { position } = geometry.attributes
  const colors = new Float32Array(position.count * 3)
  for (let i = 0; i < position.count; i++) {
    const fade = 1 - position.getX(i) / LENGTH
    colors.set([base.r * fade, base.g * fade, base.b * fade], i * 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  const material = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: OPACITY,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const mesh = new THREE.Mesh(geometry, material)

  const stopAtWall = (maze: Maze, { x, y, angle }: Player) => {
    let reach = 0
    while (reach < LENGTH && !isWall(maze, x + Math.cos(angle) * reach, y + Math.sin(angle) * reach)) {
      reach += STEP
    }
    mesh.scale.setScalar(Math.min(reach, LENGTH) / LENGTH)
  }

  const dispose = () => {
    geometry.dispose()
    material.dispose()
  }

  return { mesh, stopAtWall, dispose }
}
