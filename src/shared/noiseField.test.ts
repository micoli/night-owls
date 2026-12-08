import { describe, expect, it } from 'vitest'
import { HEARING_RANGE, NOISE_INTERVAL_SECONDS, NOISE_LIFETIME_SECONDS } from './config'
import { NoiseField } from './noiseField'
import { testPlayer } from './testMaze'

const ORIGIN = { x: 1, y: 1 }

const emitted = () => {
  const field = new NoiseField()
  field.emit('walker', 'hider', ORIGIN)
  return field
}

describe('NoiseField', () => {
  it('is heard by the other team and by its source, not by teammates', () => {
    const field = emitted()

    expect(field.heardBy(testPlayer({ id: 'enemy', role: 'seeker', ...ORIGIN }))).toHaveLength(1)
    expect(field.heardBy(testPlayer({ id: 'walker', ...ORIGIN }))).toHaveLength(1)
    expect(field.heardBy(testPlayer({ id: 'mate', ...ORIGIN }))).toHaveLength(0)
  })

  it('does not carry beyond the hearing range', () => {
    const far = testPlayer({ id: 'enemy', role: 'seeker', x: HEARING_RANGE * 3 })

    expect(emitted().heardBy(far)).toHaveLength(0)
  })

  it('rate limits a source, then fades out', () => {
    const field = emitted()
    const self = testPlayer({ id: 'walker' })
    field.emit('walker', 'hider', ORIGIN)
    expect(field.heardBy(self)).toHaveLength(1)

    field.step(NOISE_INTERVAL_SECONDS)
    field.emit('walker', 'hider', ORIGIN)
    expect(field.heardBy(self)).toHaveLength(2)

    field.step(NOISE_LIFETIME_SECONDS)
    expect(field.heardBy(self)).toHaveLength(0)
  })
})
