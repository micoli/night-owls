import { generateName } from '../shared/nameGenerator'

const STORAGE_KEY = 'playerName'

export const savePlayerName = (name: string) => localStorage.setItem(STORAGE_KEY, name)

export const createPlayerName = () => generateName(crypto.getRandomValues(new Uint32Array(1))[0])

export const loadPlayerName = (): string => {
  const saved = localStorage.getItem(STORAGE_KEY)?.trim()
  if (saved) return saved
  const name = createPlayerName()
  savePlayerName(name)
  return name
}
