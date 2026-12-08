import type { GameMode } from '../types'
import { contagion } from './contagion'
import type { ModeRules } from './modeRules'
import { prison } from './prison'

export const MODE_RULES: Record<GameMode, ModeRules> = { contagion, prison }

export const GAME_MODES = Object.keys(MODE_RULES) as GameMode[]
