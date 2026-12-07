interface Props {
  daylight: boolean
  revealAll: boolean
  latency: number
  onDaylight: (value: boolean) => void
  onRevealAll: (value: boolean) => void
  onLatency: (value: number) => void
}

export const DebugToolbar = ({ daylight, revealAll, latency, onDaylight, onRevealAll, onLatency }: Props) => (
  <header className="toolbar">
    <span>Écran actif : survol ou touches 1-4 · Q/D tourner · Z/S avancer, reculer · Maj : marche discrète · Espace : lampe</span>
    <label>
      <input type="checkbox" checked={daylight} onChange={(e) => onDaylight(e.target.checked)} />
      Plein jour
    </label>
    <label>
      <input type="checkbox" checked={revealAll} onChange={(e) => onRevealAll(e.target.checked)} />
      Tout révéler
    </label>
    <label>
      Latence {latency} ms
      <input type="range" min={0} max={300} step={10} value={latency} onChange={(e) => onLatency(Number(e.target.value))} />
    </label>
  </header>
)
