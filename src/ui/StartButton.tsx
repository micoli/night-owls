const MIN_PLAYERS = 2

export const StartButton = ({ players, onStart }: { players: number; onStart: () => void }) => {
  const isWaiting = players < MIN_PLAYERS

  return (
    <div className="start-overlay">
      <button className="start-button" disabled={isWaiting} onClick={onStart}>
        ▶ Lancer la manche
      </button>
      {isWaiting && <span>En attente d'un second joueur</span>}
    </div>
  )
}
