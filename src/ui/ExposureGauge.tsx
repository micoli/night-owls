export const ExposureGauge = ({ exposure }: { exposure: number }) => {
  const percent = Math.min(100, Math.round(exposure * 100))

  return (
    <div className="exposure" role="meter" aria-label="Exposition" aria-valuenow={percent}>
      <strong>REPÉRÉ ! {percent} %</strong>
      <div className="exposure-bar">
        <div style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
