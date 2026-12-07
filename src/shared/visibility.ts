import { BEAM_REVEAL_RANGE, CONE_HALF_ANGLE, CONE_RANGE, HALO_RANGE } from './config'
import { isWall, type Maze } from './map'
import type { Player } from './types'

const SAMPLE_STEP = 0.1
const BEAM_RAYS = 8
const BEAM_STEP = 0.5

type Point = { x: number; y: number }

export const hasLineOfSight = (maze: Maze, from: Point, to: Point): boolean => {
  const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / SAMPLE_STEP)
  for (let i = 1; i < steps; i++) {
    const t = i / steps
    if (isWall(maze, from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t)) return false
  }
  return true
}

export const isLit = (maze: Maze, source: Player, target: Point): boolean => {
  if (!source.flashlight) return false
  if (Math.hypot(target.x - source.x, target.y - source.y) > CONE_RANGE) return false
  const bearing = Math.atan2(target.y - source.y, target.x - source.x)
  const offset = Math.atan2(Math.sin(bearing - source.angle), Math.cos(bearing - source.angle))
  if (Math.abs(offset) > CONE_HALF_ANGLE) return false
  return hasLineOfSight(maze, source, target)
}

export const canSee = (maze: Maze, viewer: Player, target: Player): boolean => {
  if (viewer.id === target.id) return true
  if (viewer.role === 'seeker' && target.role === 'seeker') return true
  if (isLit(maze, viewer, target)) return true
  const distance = Math.hypot(target.x - viewer.x, target.y - viewer.y)
  const range = target.flashlight ? BEAM_REVEAL_RANGE : HALO_RANGE
  return distance <= range && hasLineOfSight(maze, viewer, target)
}

export const canSeeBeam = (maze: Maze, viewer: Player, source: Player): boolean => {
  if (!source.flashlight) return false
  for (let ray = 0; ray <= BEAM_RAYS; ray++) {
    const angle = source.angle - CONE_HALF_ANGLE + (2 * CONE_HALF_ANGLE * ray) / BEAM_RAYS
    for (let distance = BEAM_STEP; distance <= CONE_RANGE; distance += BEAM_STEP) {
      const lit = {
        x: source.x + Math.cos(angle) * distance,
        y: source.y + Math.sin(angle) * distance,
      }
      if (isWall(maze, lit.x, lit.y)) break
      const range = Math.hypot(lit.x - viewer.x, lit.y - viewer.y)
      if (range <= BEAM_REVEAL_RANGE && hasLineOfSight(maze, viewer, lit)) return true
    }
  }
  return false
}
