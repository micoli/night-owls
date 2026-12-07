export const Countdown = ({ seconds }: { seconds: number }) => (
  <div className="countdown" role="timer" aria-live="assertive">
    {Math.ceil(seconds)}
  </div>
)
