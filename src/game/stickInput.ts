import { SNEAK_FACTOR, TURN_SPEED } from '../shared/config'

export type Stick = { x: number; y: number }

const DEAD_ZONE = 0.15
const SNEAK_LIMIT = SNEAK_FACTOR + 0.1
const TURN_WINDOW_SECONDS = 0.2
const AIM_TOLERANCE = Math.PI / 3
// The isometric camera shows the maze rotated by 45°.
const CAMERA_ANGLE = Math.PI / 4

export const isPushed = ({ x, y }: Stick) => Math.hypot(x, y) > DEAD_ZONE

// The character heads where the stick points on screen, at a speed set by how far it is pushed.
export const stickInput = (stick: Stick, angle: number) => {
  const bearing = Math.atan2(stick.y, stick.x) - CAMERA_ANGLE
  const error = Math.atan2(Math.sin(bearing - angle), Math.cos(bearing - angle))
  const turn = Math.max(-1, Math.min(1, error / (TURN_SPEED * TURN_WINDOW_SECONDS)))
  const push = Math.min(1, Math.hypot(stick.x, stick.y))
  const sneak = push <= SNEAK_LIMIT
  if (Math.abs(error) > AIM_TOLERANCE) return { turn, thrust: 0, sneak }
  // Sneaking already slows the character down, hence the compensation.
  return { turn, thrust: sneak ? Math.min(1, push / SNEAK_FACTOR) : push, sneak }
}
