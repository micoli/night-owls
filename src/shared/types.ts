export type Role = 'seeker' | 'hider'
export type Phase = 'lobby' | 'playing' | 'over'
export type NoiseKind = Role | 'fuse'
export type GameMode = 'contagion' | 'prison' | 'freeForAll' | 'armedPrey'
// 'everyone' ends a round without teams, ranked by score.
export type Winner = Role | 'everyone'

export interface Input {
  turn: number
  thrust: number
  sneak: boolean
  flashlight: boolean
  flash?: boolean
}

export type Action = { kind: 'start' } | { kind: 'accept' } | { kind: 'mode'; mode: GameMode }

export interface Player {
  id: string
  name: string
  role: Role
  x: number
  y: number
  angle: number
  flashlight: boolean
  battery: number
  escaped: boolean
  sittingOut: boolean
  exposure: number
  stun: number
  jailed: boolean
  // Seconds during which a freed hider cannot be caught.
  immunity: number
  blinded: number
  flashCooldown: number
  // Kept from one round to the next.
  score: number
  roundScore: number
}

// A flashlight whose holder is out of sight but whose light is not.
export type Glow = Pick<Player, 'id' | 'x' | 'y' | 'angle'>

export interface Noise {
  id: number
  kind: NoiseKind
  x: number
  y: number
  age: number
}

export interface Fuse {
  x: number
  y: number
  progress: number
  // Once completed, a fuse recovers from sabotage unless fully emptied.
  activated: boolean
}

export interface RosterEntry {
  id: string
  name: string
  role: Role
  escaped: boolean
  sittingOut: boolean
  jailed: boolean
  score: number
  roundScore: number
}

export interface Snapshot {
  phase: Phase
  mode: GameMode
  jail: { x: number; y: number; progress: number } | null
  countdown: number
  timeLeft: number
  winner: Winner | null
  selfId: string
  mazeId: number
  players: Player[]
  roster: RosterEntry[]
  fuses: Fuse[]
  exitOpen: boolean
  noises: Noise[]
  glows: Glow[]
  readyCheck: { secondsLeft: number; accepted: boolean } | null
}
