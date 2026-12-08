import type { GameMode } from '../types'
import { armedPrey } from './armedPrey'
import { contagion } from './contagion'
import { freeForAll } from './freeForAll'
import type { ModeRules } from './modeRules'
import { prison } from './prison'

export const MODE_RULES: Record<GameMode, ModeRules> = { contagion, prison, freeForAll, armedPrey }

export const GAME_MODES = Object.keys(MODE_RULES) as GameMode[]
