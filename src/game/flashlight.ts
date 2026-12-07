import * as THREE from 'three'
import { CONE_HALF_ANGLE, CONE_RANGE } from '../shared/config'
import type { Maze } from '../shared/map'
import type { Player } from '../shared/types'
import { createBeam } from './beam'

// Held under the chin, just below the eyes.
const HEIGHT = 0.54
// The lens stays within the collision radius, so the beam never starts inside a wall.
const TIP = 0.29
const LENGTH = 0.14
const LENS_ON = 0xfff2c0
const INTENSITY = 40
const LENS_OFF = 0x333333

export const createFlashlight = () => {
  const bodyGeometry = new THREE.CylinderGeometry(0.06, 0.045, LENGTH, 12).rotateZ(-Math.PI / 2)
  const lensGeometry = new THREE.CircleGeometry(0.055, 16).rotateY(Math.PI / 2)
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x9a9aa5,
    emissive: 0x9a9aa5,
    emissiveIntensity: 0.25,
  })
  const lensMaterial = new THREE.MeshBasicMaterial()

  const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
  body.position.set(TIP - LENGTH / 2, HEIGHT, 0)
  const lens = new THREE.Mesh(lensGeometry, lensMaterial)
  lens.position.set(TIP + 0.002, HEIGHT, 0)

  const light = new THREE.SpotLight(LENS_ON, INTENSITY, CONE_RANGE, CONE_HALF_ANGLE, 0.25, 1)
  light.position.set(TIP + 0.01, HEIGHT, 0)
  light.target.position.set(TIP + 3, 0.1, 0)
  light.castShadow = true
  light.shadow.camera.near = 0.05

  const beam = createBeam(LENS_ON)
  beam.mesh.position.set(TIP, HEIGHT, 0)

  light.shadow.needsUpdate = true

  const model = new THREE.Group()
  model.add(body, lens, beam.mesh)
  const group = new THREE.Group()
  group.add(model, light, light.target)

  // Lights are dimmed rather than hidden: changing their number recompiles every shader.
  const setOn = (on: boolean) => {
    light.intensity = on ? INTENSITY : 0
    light.shadow.autoUpdate = on
  }

  const hide = () => {
    model.visible = false
    setOn(false)
  }

  const glow = (angle: number) => {
    group.rotation.y = -angle
    model.visible = false
    setOn(true)
  }

  const update = (maze: Maze, player: Player) => {
    const { angle, flashlight: on } = player
    group.rotation.y = -angle
    beam.stopAtWall(maze, player)
    model.visible = true
    setOn(on)
    beam.mesh.visible = on
    lensMaterial.color.set(on ? LENS_ON : LENS_OFF)
  }

  const dispose = () =>
    [bodyGeometry, lensGeometry, bodyMaterial, lensMaterial, light, beam].forEach((item) =>
      item.dispose(),
    )

  return { group, update, glow, hide, dispose }
}
