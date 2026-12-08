import { useSyncExternalStore } from 'react'

const query = () => matchMedia('(hover: none) and (pointer: coarse)')

const subscribe = (onChange: () => void) => {
  const media = query()
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export const useTouchDevice = () => useSyncExternalStore(subscribe, () => query().matches)
