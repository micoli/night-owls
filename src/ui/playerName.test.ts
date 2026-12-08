import { beforeEach, describe, expect, it, vi } from 'vitest'
import { generateName } from '../shared/nameGenerator'
import { loadPlayerName, savePlayerName } from './playerName'

beforeEach(() => {
  const store = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  })
})

describe('player name', () => {
  it('generates a capitalized name that only depends on the entropy', () => {
    expect(generateName(42)).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/)
    expect(generateName(42)).toBe(generateName(42))
    expect(generateName(42)).not.toBe(generateName(43))
  })

  it('keeps the generated name from one visit to the next', () => {
    expect(loadPlayerName()).toBe(loadPlayerName())
  })

  it('prefers the saved name, unless it is blank', () => {
    savePlayerName('  Olive ')
    expect(loadPlayerName()).toBe('Olive')

    savePlayerName('   ')
    expect(loadPlayerName()).not.toBe('')
  })
})
