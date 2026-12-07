interface Props {
  secondsLeft: number
  accepted: boolean
  onAccept: () => void
}

export const ReadyCheck = ({ secondsLeft, accepted, onAccept }: Props) => (
  <div className="result-overlay">
    <div className="result-card won" role="alertdialog" aria-label="Nouvelle manche">
      <p>Nouvelle manche dans {Math.max(0, Math.ceil(secondsLeft))} s</p>
      {accepted ? (
        <small>En attente des autres joueurs</small>
      ) : (
        <button className="start-button" onClick={onAccept}>
          ✓ Je joue
        </button>
      )}
    </div>
  </div>
)
