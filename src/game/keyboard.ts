const pressed = new Set<string>()
const toggleListeners = new Set<() => void>()
const flashListeners = new Set<() => void>()

const isTextField = (target: EventTarget | null): boolean =>
  target instanceof HTMLInputElement && target.type === 'text'

window.addEventListener('keydown', (event) => {
  if (isTextField(event.target)) return
  pressed.add(event.code)
  if (event.code === 'KeyE' && !event.repeat) flashListeners.forEach((listener) => listener())
  // Outside a game, Space keeps activating the focused control.
  if (event.code !== 'Space' || toggleListeners.size === 0) return
  // Otherwise a focused button or checkbox would consume the key.
  event.preventDefault()
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  if (!event.repeat) toggleListeners.forEach((listener) => listener())
})
window.addEventListener('keyup', (event) => pressed.delete(event.code))
window.addEventListener('blur', () => pressed.clear())

export const onFlashlightToggle = (listener: () => void) => {
  toggleListeners.add(listener)
  return () => void toggleListeners.delete(listener)
}

export const onFlashPress = (listener: () => void) => {
  flashListeners.add(listener)
  return () => void flashListeners.delete(listener)
}

const axis = (negative: string[], positive: string[]): number =>
  Number(positive.some((key) => pressed.has(key))) - Number(negative.some((key) => pressed.has(key)))

// Physical key codes, so WASD also covers ZQSD on AZERTY layouts.
export const readKeyboard = () => ({
  turn: axis(['KeyA', 'ArrowLeft'], ['KeyD', 'ArrowRight']),
  thrust: axis(['KeyS', 'ArrowDown'], ['KeyW', 'ArrowUp']),
  sneak: pressed.has('ShiftLeft') || pressed.has('ShiftRight'),
})
