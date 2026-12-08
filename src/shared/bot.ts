import { FLASH_RANGE, TURN_SPEED } from './config'
import { Discovery } from './discovery'
import { canFlash } from './flash'
import { isWall, type Maze } from './map'
import { MAZES } from './mazes'
import { nearestCell, nextWaypoint, type IsBlocked, type Point } from './path'
import type { Input, Player, Snapshot } from './types'

const IDLE: Input = { turn: 0, thrust: 0, sneak: false, flashlight: false }
const MEMORY_SECONDS = 3
const DANGER_RANGE = 6
const LOW_BATTERY = 0.15
const FULL_BATTERY = 0.9
const AIM_TOLERANCE = 0.5
const REACHED = 0.4
const TURN_WINDOW_SECONDS = 1 / 20
const OWN_NOISE_RANGE = 1.5
const FLASH_TRIGGER_RANGE = FLASH_RANGE * 0.75

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

const cellsOf = ({ width, height }: Maze): Point[] =>
  Array.from({ length: width * height }, (_, i) => ({
    x: (i % width) + 0.5,
    y: Math.floor(i / width) + 0.5,
  }))

const closest = <T extends Point>(from: Point, points: T[]): T | undefined =>
  [...points].sort((a, b) => distance(from, a) - distance(from, b))[0]

export class Bot {
  private lead: { point: Point; seconds: number } | null = null
  private patrol: Point | null = null
  private isRecharging = false
  private readonly discovery = new Discovery()
  private maze: Maze = MAZES[0]

  constructor(private readonly random: () => number = Math.random) {}

  think(snapshot: Snapshot, dt: number): Input {
    this.maze = MAZES[snapshot.mazeId]
    this.discovery.update(snapshot)
    const self = snapshot.players.find((p) => p.id === snapshot.selfId)
    if (!self || self.escaped || self.jailed || snapshot.phase !== 'playing' || snapshot.countdown > 0) {
      this.lead = null
      this.patrol = null
      return IDLE
    }
    if (this.lead && (this.lead.seconds -= dt) <= 0) this.lead = null
    const isHunting = self.role === 'seeker' || snapshot.mode === 'freeForAll'
    if (isHunting) return this.seek(self, snapshot)
    return { ...this.hide(self, snapshot), flash: this.shouldFlash(self, snapshot) }
  }

  private seek(self: Player, snapshot: Snapshot): Input {
    if (self.battery < LOW_BATTERY) this.isRecharging = true
    if (self.battery > FULL_BATTERY) this.isRecharging = false
    const flashlight = self.battery > 0
    const prey = closest(self, snapshot.players.filter((p) => this.isPrey(p, self, snapshot)))
    if (prey) {
      this.lead = { point: { x: prey.x, y: prey.y }, seconds: MEMORY_SECONDS }
      return { ...this.walk(self, prey), flashlight }
    }
    const charger = this.isRecharging ? closest(self, this.known(this.maze.chargers)) : undefined
    if (charger) return { ...this.walk(self, charger), flashlight: false }
    const noise = closest(
      self,
      // Without teams, a bot would otherwise chase its own footsteps.
      snapshot.mode === 'freeForAll'
        ? snapshot.noises.filter((n) => distance(self, n) > OWN_NOISE_RANGE)
        : snapshot.noises.filter((n) => n.kind !== 'seeker'),
    )
    if (noise) this.lead = { point: { x: noise.x, y: noise.y }, seconds: MEMORY_SECONDS }
    if (this.lead && distance(self, this.lead.point) < REACHED) this.lead = null
    const target = this.lead?.point ?? this.wander(self)
    return { ...this.walk(self, target), flashlight }
  }

  private isPrey(other: Player, self: Player, { mode }: Snapshot): boolean {
    if (mode === 'freeForAll') return other.id !== self.id && other.immunity === 0
    return other.role === 'hider' && !other.jailed
  }

  private shouldFlash(self: Player, { mode, players }: Snapshot): boolean {
    if (mode !== 'armedPrey' || !canFlash(self)) return false
    return players.some((p) => p.role === 'seeker' && p.blinded === 0 && distance(self, p) < FLASH_TRIGGER_RANGE)
  }

  private hide(self: Player, snapshot: Snapshot): Input {
    const threats = [
      ...snapshot.players.filter((p) => p.role === 'seeker'),
      ...snapshot.glows,
      ...snapshot.noises.filter((n) => n.kind === 'seeker'),
    ]
    const threat = closest(self, threats)
    if (threat && distance(self, threat) < DANGER_RANGE) {
      const score = (point: Point) => distance(point, threat) - distance(point, self)
      const floors = this.known(cellsOf(this.maze)).filter(({ x, y }) => !isWall(this.maze, x, y))
      const refuge = floors.sort((a, b) => score(b) - score(a))[0]
      this.lead = { point: refuge, seconds: MEMORY_SECONDS }
    }
    if (this.lead) return this.walk(self, this.lead.point, snapshot.exitOpen)
    // So does the jail, as soon as a teammate is locked in it.
    if (snapshot.jail && snapshot.roster.some((p) => p.jailed)) return this.walk(self, snapshot.jail)
    // An open exit shows on every hider's minimap, discovered or not.
    if (snapshot.exitOpen) {
      const door = closest(self, this.maze.exit.map(({ x, y }) => ({ x: x + 0.5, y: y + 0.5 })))!
      return this.walk(self, door, true)
    }
    const fuse = closest(self, this.known(snapshot.fuses).filter((f) => f.progress < 1))
    if (fuse) return this.walk(self, fuse)
    return { ...this.walk(self, this.wander(self)), flashlight: self.battery > 0 }
  }

  private known<T extends Point>(points: T[]): T[] {
    return points.filter(({ x, y }) => this.discovery.has(x, y))
  }

  private readonly isKnownWall =
    (exitOpen: boolean): IsBlocked =>
    (x, y) =>
      this.discovery.has(x, y) && isWall(this.maze, x, y, exitOpen)

  // Heads for the closest unexplored cell, then patrols at random once everything is known.
  private wander(self: Player): Point {
    const isExploring = this.patrol && !this.discovery.has(this.patrol.x, this.patrol.y)
    if (isExploring) return this.patrol!
    const unknown = nearestCell(this.maze, self, this.isKnownWall(false), (x, y) => !this.discovery.has(x, y))
    if (unknown) return (this.patrol = unknown)
    if (!this.patrol || distance(self, this.patrol) < REACHED) {
      const floors = cellsOf(this.maze).filter(({ x, y }) => !isWall(this.maze, x, y))
      this.patrol = floors[Math.floor(this.random() * floors.length)]
    }
    return this.patrol
  }

  private walk(self: Player, goal: Point, exitOpen = false): Input {
    if (distance(self, goal) < REACHED / 2) return IDLE
    const waypoint = nextWaypoint(this.maze, self, goal, this.isKnownWall(exitOpen))
    const bearing = Math.atan2(waypoint.y - self.y, waypoint.x - self.x)
    const error = Math.atan2(Math.sin(bearing - self.angle), Math.cos(bearing - self.angle))
    const turn = Math.max(-1, Math.min(1, error / (TURN_SPEED * TURN_WINDOW_SECONDS)))
    return { ...IDLE, turn, thrust: Math.abs(error) < AIM_TOLERANCE ? 1 : 0 }
  }
}
