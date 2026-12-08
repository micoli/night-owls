const PARAM = 'game'

export const inviteUrl = (code: string) => `${location.origin}${location.pathname}?${PARAM}=${code}`

export const invitedCode = () => (new URLSearchParams(location.search).get(PARAM) ?? '').toUpperCase()
