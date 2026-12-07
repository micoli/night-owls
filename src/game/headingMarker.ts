import * as THREE from 'three'
import { WALL_HEIGHT } from './dimensions'

const LENGTH = 0.26
const HALF_WIDTH = 0.11
const NOTCH = 0.07

// A small chevron above the head, so that walls do not hide the heading.
export const createHeadingMarker = () => {
  const chevron = new THREE.Shape()
    .moveTo(LENGTH / 2, 0)
    .lineTo(-LENGTH / 2, HALF_WIDTH)
    .lineTo(-LENGTH / 2 + NOTCH, 0)
    .lineTo(-LENGTH / 2, -HALF_WIDTH)
  const geometry = new THREE.ShapeGeometry(chevron).rotateX(-Math.PI / 2)
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.55,
    depthTest: false,
  })
  const group = new THREE.Mesh(geometry, material)
  group.renderOrder = 2
  group.position.y = WALL_HEIGHT * 1.15

  const dispose = () => {
    geometry.dispose()
    material.dispose()
  }

  return { group, dispose }
}
