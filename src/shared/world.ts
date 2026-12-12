import * as config from './config'
import { canFlash, fireFlash } from './flash'
import { Jail, jailSpot } from './jail'
import { isExit, type Maze } from './map'
import { MAZES } from './mazes'
import { GAME_MODES, MODE_RULES } from './modes'
import { move } from './movement'
import { NoiseField, type NoiseFieldSave } from './noiseField'
import { isInSafeZone } from './safeZone'
import type { Action, Fuse, GameMode, Input, Phase, Player, Role, Snapshot, Winner } from './types'
import { canSee, canSeeBeam, hasLineOfSight, isLit } from './visibility'

const IDLE: Input = { turn: 0, thrust: 0, sneak: false, flashlight: false }

type Point = { x: number; y: number }

const isNear = (a: Point, b: Point, radius: number) => Math.hypot(a.x - b.x, a.y - b.y) <= radius

const createFuses = (maze: Maze): Fuse[] => maze.fuseSpots.map((spot) => ({ ...spot, progress: 0, activated: false }))

const isActive = (player: Player) => !player.escaped && !player.sittingOut

const isFree = (player: Player) => isActive(player) && !player.jailed

const freshState = { sittingOut: false, battery: 1, escaped: false, exposure: 0, flashlight: false, angle: 0, jailed: false, immunity: 0, roundScore: 0, blinded: 0, flashCooldown: 0 }

// Plain data, so that a successor or a saved game can resume the world.
export interface WorldSave {
  phase: Phase
  countdown: number
  timeLeft: number
  winner: Winner | null
  mode: GameMode
  mazeId: number
  jail: { x: number; y: number; progress: number } | null
  fuses: Fuse[]
  players: Player[]
  inputs: [string, Input][]
  readyCheck: { secondsLeft: number; accepted: string[] } | null
  noises: NoiseFieldSave
}

export class World {
  phase: Phase = 'lobby'
  countdown = 0
  timeLeft = config.ROUND_SECONDS
  winner: Winner | null = null
  mode: GameMode = 'contagion'
  private jail: Jail | null = null
  revealAll = false
  chooseSeeker = (participants: string[]) => Math.floor(Math.random() * participants.length)
  mazeId = 0
  fuses = createFuses(MAZES[0])
  chooseMaze = (current: number) =>
    (current + 1 + Math.floor(Math.random() * (MAZES.length - 1))) % MAZES.length
  readonly players = new Map<string, Player>()
  // Bumped by every change of phase, roster or mode: what a successor must not miss.
  revision = 0
  host = ''
  hostMigration = true
  // Players who must come back to the new host before the time runs out.
  private readonly held = new Map<string, number>()
  private readonly inputs = new Map<string, Input>()
  // Kept apart from the inputs, so that a short press is never overwritten before the next step.
  private readonly flashRequests = new Set<string>()
  private readyCheck: { secondsLeft: number; accepted: Set<string> } | null = null
  private readonly noises = new NoiseField()

  get maze(): Maze {
    return MAZES[this.mazeId]
  }

  private get rules() {
    return MODE_RULES[this.mode]
  }

  get exitOpen(): boolean {
    return this.fuses.filter((fuse) => fuse.progress >= 1).length >= config.FUSES_TO_OPEN_EXIT
  }

  static restore(save: WorldSave): World {
    const world = new World()
    const saved = structuredClone(save)
    Object.assign(world, {
      phase: saved.phase,
      countdown: saved.countdown,
      timeLeft: saved.timeLeft,
      winner: saved.winner,
      mode: saved.mode,
      mazeId: saved.mazeId,
      fuses: saved.fuses,
    })
    world.jail = saved.jail && Object.assign(new Jail(saved.jail.x, saved.jail.y), { progress: saved.jail.progress })
    saved.players.forEach((player) => world.players.set(player.id, player))
    saved.inputs.forEach(([id, input]) => world.inputs.set(id, input))
    world.readyCheck = saved.readyCheck && { ...saved.readyCheck, accepted: new Set(saved.readyCheck.accepted) }
    world.noises.load(saved.noises)
    return world
  }

  save(): WorldSave {
    return structuredClone({
      phase: this.phase,
      countdown: this.countdown,
      timeLeft: this.timeLeft,
      winner: this.winner,
      mode: this.mode,
      mazeId: this.mazeId,
      jail: this.jail && { x: this.jail.x, y: this.jail.y, progress: this.jail.progress },
      fuses: this.fuses,
      players: [...this.players.values()],
      inputs: [...this.inputs],
      readyCheck: this.readyCheck && { ...this.readyCheck, accepted: [...this.readyCheck.accepted] },
      noises: this.noises.save(),
    })
  }

  // The player who takes over if the host disappears.
  successor(): string | null {
    if (!this.hostMigration) return null
    return [...this.players.keys()].find((id) => id !== this.host) ?? null
  }

  has(id: string): boolean {
    return this.players.has(id)
  }

  nameOf(id: string): string | undefined {
    return this.players.get(id)?.name
  }

  act(id: string, action: Action): void {
    if (action.kind === 'start') return this.requestStart(id)
    if (action.kind === 'accept') return this.accept(id)
    if (action.kind === 'mode') return this.setMode(action.mode)
  }

  holdPlacesBut(id: string): void {
    this.players.forEach((_, playerId) => {
      if (playerId !== id) this.held.set(playerId, config.REJOIN_SECONDS)
    })
  }

  reconnect(id: string): void {
    this.held.delete(id)
  }

  add(id: string, name: string): boolean {
    if (this.players.has(id) || this.players.size >= config.MAX_PLAYERS) return false
    const spawn = this.maze.spawns[this.players.size]
    const role: Role = this.phase === 'playing' && this.rules.hasTeams ? 'seeker' : 'hider'
    this.players.set(id, { id, name, role, ...spawn, ...freshState, stun: 0, score: 0 })
    this.revision++
    return true
  }

  remove(id: string): void {
    this.players.delete(id)
    this.inputs.delete(id)
    this.held.delete(id)
    this.revision++
    this.checkEnd()
  }

  setMode(mode: GameMode): void {
    if (this.phase === 'playing' || this.readyCheck || !GAME_MODES.includes(mode)) return
    this.mode = mode
    this.revision++
  }

  setInput(id: string, input: Input): void {
    this.inputs.set(id, input)
    if (input.flash) this.flashRequests.add(id)
  }

  // Players who do not accept in time sit the round out, so nobody can hold the others back.
  requestStart(requesterId: string): void {
    if (this.readyCheck || this.phase === 'playing' || this.players.size < 2) return
    if (!this.players.has(requesterId)) return
    this.readyCheck = { secondsLeft: config.READY_CHECK_SECONDS, accepted: new Set([requesterId]) }
    this.revision++
  }

  accept(id: string): void {
    this.readyCheck?.accepted.add(id)
  }

  start(seekerIndex?: number, participants: string[] = [...this.players.keys()]): void {
    if (participants.length < 2) return
    const rules = this.rules
    const first = seekerIndex ?? this.chooseSeeker(participants)
    const count = rules.seekerCount(participants.length)
    const spacing = Math.floor(participants.length / count)
    const seekerIds = Array.from({ length: count }, (_, i) => participants[(first + i * spacing) % participants.length])
    this.phase = 'playing'
    this.winner = null
    this.countdown = config.COUNTDOWN_SECONDS
    this.timeLeft = config.ROUND_SECONDS
    this.mazeId = this.chooseMaze(this.mazeId)
    this.fuses = rules.hasTeams ? createFuses(this.maze) : []
    const cell = jailSpot(this.maze)
    this.jail = rules.hasJail ? new Jail(cell.x, cell.y) : null
    this.noises.clear()
    this.flashRequests.clear()
    ;[...this.players.values()].forEach((player, index) => {
      const isSeeker = seekerIds.includes(player.id)
      Object.assign(player, this.maze.spawns[index], freshState, {
        sittingOut: !participants.includes(player.id),
        role: isSeeker ? 'seeker' : 'hider',
        stun: isSeeker ? config.HEAD_START_SECONDS : 0,
      })
    })
  }

  step(dt: number): void {
    const before = this.landmarks()
    this.advance(dt)
    if (this.landmarks() !== before) this.revision++
  }

  private landmarks(): string {
    return `${this.phase}|${this.mode}|${this.mazeId}|${this.winner}|${!!this.readyCheck}`
  }

  private stepHeld(dt: number): void {
    ;[...this.held].forEach(([id, left]) => {
      if (left > dt) return void this.held.set(id, left - dt)
      this.remove(id)
    })
  }

  private advance(dt: number): void {
    this.stepHeld(dt)
    if (this.readyCheck) this.stepReadyCheck(dt)
    if (this.countdown > 0) {
      this.countdown = Math.max(0, this.countdown - dt)
      return
    }
    this.noises.step(dt)
    this.players.forEach((player) => {
      if (isActive(player)) this.stepPlayer(player, dt)
    })
    if (this.phase !== 'playing') return
    this.timeLeft = Math.max(0, this.timeLeft - dt)
    this.stepFlashes()
    this.infect(dt)
    this.stepJail(dt)
    this.players.forEach((player) => this.tryEscape(player))
    this.fuses.forEach((fuse) => this.updateFuse(fuse, dt))
    this.checkEnd()
  }

  snapshotFor(id: string): Snapshot {
    const viewer = this.players.get(id)
    const everyone = [...this.players.values()]
    const isSpectator = !!viewer && !isActive(viewer)
    const showAll = this.revealAll || this.phase !== 'playing' || isSpectator
    const players = everyone.filter((p) => {
      if (p.id === id) return true
      if (!isActive(p)) return false
      return showAll || (viewer && canSee(this.maze, viewer, p))
    })
    const glows =
      viewer?.role === 'hider'
        ? everyone
            .filter((p) => this.canHunt(p) && !players.includes(p) && canSeeBeam(this.maze, viewer, p))
            .map(({ id, x, y, angle }) => ({ id, x, y, angle }))
        : []
    const readyCheck = this.readyCheck && {
      secondsLeft: this.readyCheck.secondsLeft,
      accepted: this.readyCheck.accepted.has(id),
    }
    return {
      readyCheck,
      glows,
      players,
      phase: this.phase,
      mode: this.mode,
      jail: this.jail && { x: this.jail.x, y: this.jail.y, progress: this.jail.progress },
      countdown: this.countdown,
      timeLeft: this.timeLeft,
      winner: this.winner,
      selfId: id,
      mazeId: this.mazeId,
      roster: everyone.map(({ id, name, role, escaped, sittingOut, jailed, score, roundScore }) => ({
        id,
        name,
        role,
        escaped,
        sittingOut,
        jailed,
        score,
        roundScore,
      })),
      fuses: this.fuses,
      exitOpen: this.exitOpen,
      noises: viewer ? this.noises.heardBy(viewer, this.rules.hasTeams) : [],
    }
  }

  private stepPlayer(player: Player, dt: number): void {
    const input = this.inputs.get(player.id) ?? IDLE
    player.stun = Math.max(0, player.stun - dt)
    player.immunity = Math.max(0, player.immunity - dt)
    player.blinded = Math.max(0, player.blinded - dt)
    player.flashCooldown = Math.max(0, player.flashCooldown - dt)
    this.updateBattery(player, input, dt)
    if (this.phase !== 'playing') return
    player.angle += input.turn * config.TURN_SPEED * dt
    if (player.jailed || player.stun > 0 || input.thrust === 0) return
    const pace = input.sneak ? config.SNEAK_FACTOR : 1
    const distance = input.thrust * config.SPEED[player.role] * pace * dt
    const dx = Math.cos(player.angle) * distance
    const dy = Math.sin(player.angle) * distance
    const next = move(this.maze, player.x, player.y, dx, dy, player.role === 'hider' && this.exitOpen)
    const moved = next.x !== player.x || next.y !== player.y
    Object.assign(player, next)
    if (moved && !input.sneak) this.noises.emit(player.id, player.role, player)
  }

  private stepReadyCheck(dt: number): void {
    const check = this.readyCheck!
    check.secondsLeft -= dt
    const accepted = [...this.players.keys()].filter((id) => check.accepted.has(id))
    if (check.secondsLeft > 0 && accepted.length < this.players.size) return
    this.readyCheck = null
    this.start(undefined, accepted)
  }

  private isSheltered({ x, y }: Point): boolean {
    return this.exitOpen && isInSafeZone(this.maze, x, y)
  }

  private updateBattery(player: Player, input: Input, dt: number): void {
    const isJammed = player.role === 'seeker' && this.isSheltered(player)
    player.flashlight = input.flashlight && !player.jailed && player.stun === 0 && player.battery > 0 && !isJammed
    if (this.phase !== 'playing') return
    if (this.maze.chargers.some((charger) => isNear(player, charger, config.CHARGER_RADIUS))) {
      player.battery = Math.min(1, player.battery + dt / config.RECHARGE_SECONDS)
      return
    }
    if (player.flashlight) player.battery = Math.max(0, player.battery - dt / config.BATTERY_SECONDS)
  }

  private canHunt(player: Player): boolean {
    return !this.rules.hasTeams || player.role === 'seeker'
  }

  private infect(dt: number): void {
    const everyone = [...this.players.values()]
    const hunters = everyone.filter((p) => this.canHunt(p) && isActive(p))
    // Captures are applied afterwards, so that two players can catch each other at once.
    const captures = everyone.flatMap((player) => {
      const catchers = this.expose(player, hunters, dt)
      return catchers.length > 0 ? [{ player, catchers }] : []
    })
    captures.forEach(({ player, catchers }) => {
      this.award(catchers, config.CAPTURE_POINTS)
      player.exposure = 0
      this.rules.capture(player, { jail: this.jail ?? player, respawn: this.respawnFor(player) })
    })
  }

  // Returns the hunters who just completed the capture.
  private expose(target: Player, hunters: Player[], dt: number): Player[] {
    const isTeammate = this.rules.hasTeams && target.role === 'seeker'
    if (isTeammate || !isFree(target) || target.immunity > 0 || this.isSheltered(target)) {
      target.exposure = 0
      return []
    }
    const others = hunters.filter((hunter) => hunter !== target)
    const touching = this.rules.hasTeams ? others.filter((hunter) => this.isTouching(hunter, target)) : []
    const lighting = others.filter((hunter) => isLit(this.maze, hunter, target))
    if (touching.length === 0 && lighting.length === 0) {
      target.exposure = 0
      return []
    }
    const seconds = touching.length > 0 ? config.CONTACT_CATCH_SECONDS : config.CATCH_SECONDS
    // Exposure is the capture progress, from 0 to 1.
    target.exposure += dt / seconds
    return target.exposure < 1 ? [] : [...new Set([...touching, ...lighting])]
  }

  // The spawn farthest from everyone else.
  private respawnFor(target: Player): Point {
    const others = [...this.players.values()].filter((p) => p !== target && isActive(p))
    const clearance = (spawn: Point) => Math.min(...others.map((p) => Math.hypot(p.x - spawn.x, p.y - spawn.y)))
    return this.maze.spawns.reduce((best, spawn) => (clearance(spawn) > clearance(best) ? spawn : best))
  }

  private stepFlashes(): void {
    const requests = [...this.flashRequests]
    this.flashRequests.clear()
    if (!this.rules.hasFlash) return
    requests.forEach((id) => {
      const source = this.players.get(id)
      if (!source || !canFlash(source)) return
      fireFlash(this.maze, source, [...this.players.values()])
      // Everyone hears the flash, which gives its author away.
      this.noises.emit(`flash-${id}`, 'fuse', source)
    })
  }

  private stepJail(dt: number): void {
    if (!this.jail) return
    const rescuers = this.jail.step([...this.players.values()], dt)
    this.award(rescuers, config.RESCUE_POINTS)
  }

  private isTouching(seeker: Player, hider: Player): boolean {
    return (
      seeker.stun === 0 &&
      isNear(seeker, hider, config.CONTACT_RADIUS) &&
      hasLineOfSight(this.maze, seeker, hider)
    )
  }

  private tryEscape(player: Player): void {
    if (player.role !== 'hider' || !isFree(player) || !this.exitOpen) return
    if (isExit(this.maze, player.x, player.y)) player.escaped = true
  }

  private updateFuse(fuse: Fuse, dt: number): void {
    const nearby = [...this.players.values()].filter(
      (p) => isFree(p) && p.stun === 0 && isNear(p, fuse, config.FUSE_RADIUS),
    )
    const isCharging = nearby.some((p) => p.role === 'hider')
    const isResetting = nearby.some((p) => p.role === 'seeker')
    if (fuse.progress >= 1) fuse.activated = true
    if (fuse.progress <= 0) fuse.activated = false
    if (!isCharging && !isResetting) return this.driftFuse(fuse, dt)
    // A contested fuse is frozen.
    if (isCharging === isResetting) return
    const change = (isCharging ? dt : -dt) / config.FUSE_SECONDS
    const progress = Math.min(1, Math.max(0, fuse.progress + change))
    if (progress === fuse.progress) return
    fuse.progress = progress
    // Only a full activation or a full sabotage scores, so partial back and forth cannot be farmed.
    const isActivation = progress === 1 && !fuse.activated
    const isSabotage = progress === 0 && fuse.activated
    if (isActivation || isSabotage) this.award(nearby, config.FUSE_POINTS)
    this.noises.emit(`fuse-${fuse.x}-${fuse.y}`, 'fuse', fuse)
  }

  private driftFuse(fuse: Fuse, dt: number): void {
    const direction = fuse.activated ? 1 : -1
    const change = (direction * dt) / config.FUSE_DRIFT_SECONDS
    fuse.progress = Math.min(1, Math.max(0, fuse.progress + change))
  }

  private checkEnd(): void {
    if (this.phase !== 'playing') return
    const players = [...this.players.values()]
    if (!this.rules.hasTeams) return this.checkScoreEnd(players)
    const isStillInside = players.some((p) => p.role === 'hider' && isFree(p))
    if (isStillInside && this.timeLeft > 0) return
    this.phase = 'over'
    this.winner = players.some((p) => p.escaped) ? 'hider' : 'seeker'
    this.award(players.filter((p) => p.role === this.winner && !p.sittingOut), config.WIN_POINTS)
  }

  private checkScoreEnd(players: Player[]): void {
    const contenders = players.filter((p) => !p.sittingOut)
    if (contenders.length > 1 && this.timeLeft > 0) return
    this.phase = 'over'
    this.winner = 'everyone'
    const best = Math.max(...contenders.map((p) => p.roundScore))
    if (best > 0) this.award(contenders.filter((p) => p.roundScore === best), config.WIN_POINTS)
  }

  private award(players: Player[], points: number): void {
    players.forEach((player) => {
      player.score += points
      player.roundScore += points
    })
  }
}
