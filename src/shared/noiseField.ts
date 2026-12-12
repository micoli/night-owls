import { HEARING_RANGE, NOISE_BLUR, NOISE_INTERVAL_SECONDS, NOISE_LIFETIME_SECONDS } from './config'
import type { Noise, NoiseKind, Player } from './types'

type Emitted = Noise & { sourceId: string }
type Point = { x: number; y: number }

export interface NoiseFieldSave {
  noises: Emitted[]
  cooldowns: [string, number][]
  nextId: number
}

const blur = () => (Math.random() * 2 - 1) * NOISE_BLUR

export class NoiseField {
  private noises: Emitted[] = []
  private readonly cooldowns = new Map<string, number>()
  private nextId = 0

  emit(sourceId: string, kind: NoiseKind, at: Point): void {
    const key = `${sourceId}:${kind}`
    if (this.cooldowns.has(key)) return
    this.cooldowns.set(key, NOISE_INTERVAL_SECONDS)
    this.noises.push({ id: this.nextId++, sourceId, kind, x: at.x + blur(), y: at.y + blur(), age: 0 })
  }

  step(dt: number): void {
    this.cooldowns.forEach((left, key) => {
      if (left <= dt) return void this.cooldowns.delete(key)
      this.cooldowns.set(key, left - dt)
    })
    this.noises.forEach((noise) => (noise.age += dt))
    this.noises = this.noises.filter((noise) => noise.age < NOISE_LIFETIME_SECONDS)
  }

  save(): NoiseFieldSave {
    return { noises: this.noises, cooldowns: [...this.cooldowns], nextId: this.nextId }
  }

  load({ noises, cooldowns, nextId }: NoiseFieldSave): void {
    this.noises = noises
    this.cooldowns.clear()
    cooldowns.forEach(([key, left]) => this.cooldowns.set(key, left))
    this.nextId = nextId
  }

  clear(): void {
    this.noises = []
    this.cooldowns.clear()
  }

  // Players hear themselves, the other team and fuses, never their own teammates.
  heardBy(listener: Player, hasTeams = true): Noise[] {
    return this.noises
      .filter((noise) => {
        if (noise.sourceId === listener.id) return true
        if (hasTeams && noise.kind === listener.role) return false
        return Math.hypot(noise.x - listener.x, noise.y - listener.y) <= HEARING_RANGE
      })
      .map(({ sourceId, ...noise }) => noise)
  }
}
