const tokenKey = (code: string) => `playerToken:${code}`

// Per game and shared by the tabs of a browser: the last tab to join takes the place.
export const loadPlayerToken = (code: string): string => {
  const saved = localStorage.getItem(tokenKey(code))
  if (saved) return saved
  const token = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
  localStorage.setItem(tokenKey(code), token)
  return token
}
