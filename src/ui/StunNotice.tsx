export const StunNotice = ({ seconds }: { seconds: number }) => (
  <strong className="stun-notice" role="status">
    Immobilisé : {Math.ceil(seconds)} s
  </strong>
)
