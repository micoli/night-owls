import { afterEach, describe, expect, it, vi } from 'vitest'
import { invitedCode, inviteUrl, isAutoJoin, rememberCode } from './invite'

const visit = (pathname: string, search = '') =>
  vi.stubGlobal('location', { origin: 'https://example.test', pathname, search })

afterEach(() => vi.unstubAllEnvs())

describe('invite', () => {
  it('shares a link that joins right away, base path included', () => {
    vi.stubEnv('BASE_URL', '/mgames/')
    visit('/mgames/game/OTHER1')

    expect(inviteUrl('ABC234')).toBe('https://example.test/mgames/game/ABC234?join')
  })

  it.each([
    ['/game/abc234', 'ABC234'],
    ['/mgames/game/ABC234/', 'ABC234'],
    ['/game/abc', null],
    ['/', null],
  ])('reads the code from %s', (pathname, code) => {
    visit(pathname)

    expect(invitedCode()).toBe(code)
  })

  it('joins automatically only when asked to', () => {
    visit('/game/ABC234')
    expect(isAutoJoin()).toBe(false)

    visit('/game/ABC234', '?join')
    expect(isAutoJoin()).toBe(true)
  })

  it('remembers the code without the join flag', () => {
    const replaceState = vi.fn()
    vi.stubGlobal('history', { replaceState })

    rememberCode('ABC234')

    expect(replaceState).toHaveBeenCalledWith(null, '', '/game/ABC234')
  })
})
