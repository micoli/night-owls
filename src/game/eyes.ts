import * as THREE from 'three'
import { BODY_RADIUS } from './dimensions'

const EYE_HEIGHT = 0.72
const EYE_SPACING = 0.1
const EYE_RADIUS = 0.085
const PUPIL_RADIUS = 0.04

export const createEyes = () => {
  const eyeGeometry = new THREE.SphereGeometry(EYE_RADIUS, 12, 10)
  const pupilGeometry = new THREE.SphereGeometry(PUPIL_RADIUS, 10, 8)
  const white = new THREE.MeshBasicMaterial({ color: 0xdddddd })
  const black = new THREE.MeshBasicMaterial({ color: 0x050505 })
  const group = new THREE.Group()

  ;[-EYE_SPACING, EYE_SPACING].forEach((side) => {
    const eye = new THREE.Mesh(eyeGeometry, white)
    eye.position.set(BODY_RADIUS - 0.03, EYE_HEIGHT, side)
    const pupil = new THREE.Mesh(pupilGeometry, black)
    pupil.position.set(BODY_RADIUS + 0.045, EYE_HEIGHT, side)
    group.add(eye, pupil)
  })

  const dispose = () => [eyeGeometry, pupilGeometry, white, black].forEach((item) => item.dispose())

  return { group, dispose }
}
