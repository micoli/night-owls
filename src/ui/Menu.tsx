import { useState } from 'react'

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6

const createCode = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(CODE_LENGTH)))
    .map((byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length])
    .join('')

interface Props {
  onCreate: (name: string, code: string) => void
  onJoin: (name: string, code: string) => void
}

export const Menu = ({ onCreate, onJoin }: Props) => {
  const [name, setName] = useState('Joueur')
  const [code, setCode] = useState('')

  return (
    <main className="menu">
      <h1>Cache-cache dans le noir</h1>
      <label>
        Pseudo
        <input value={name} maxLength={16} onChange={(e) => setName(e.target.value)} />
      </label>
      <button onClick={() => onCreate(name, createCode())}>Créer une partie</button>
      <label>
        Code de partie
        <input value={code} maxLength={CODE_LENGTH} onChange={(e) => setCode(e.target.value.toUpperCase())} />
      </label>
      <button disabled={code.length !== CODE_LENGTH} onClick={() => onJoin(name, code)}>
        Rejoindre
      </button>
      <a href="?debug=3">Mode debug (plusieurs écrans)</a>
    </main>
  )
}
