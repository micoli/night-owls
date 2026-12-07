const LOW_LEVEL = 0.25

export const BatteryGauge = ({ level }: { level: number }) => {
  const percent = Math.ceil(level * 100)

  return (
    <div
      className={level < LOW_LEVEL ? 'battery low' : 'battery'}
      role="meter"
      aria-label="Batterie"
      aria-valuenow={percent}
    >
      <div className="battery-bar">
        <div style={{ width: `${percent}%` }} />
      </div>
      <span>{percent} %</span>
    </div>
  )
}
