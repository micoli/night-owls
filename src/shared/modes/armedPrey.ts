import { contagion } from './contagion'
import type { ModeRules } from './modeRules'

export const armedPrey: ModeRules = { ...contagion, hasFlash: true }
