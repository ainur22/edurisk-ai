import './Badge.css'

const riskLabels = {
  high: 'Жоғары',
  medium: 'Орташа',
  low: 'Төмен',
  unknown: 'Анықталмаған'
}

export default function Badge({
  level = 'unknown',
  children,
  className = ''
}) {
  const safeLevel = Object.hasOwn(riskLabels, level)
    ? level
    : 'unknown'

  return (
    <span
      className={`ui-badge ui-badge-${safeLevel} ${className}`}
    >
      <span
        className="badge-dot"
        aria-hidden="true"
      />

      {children ?? riskLabels[safeLevel]}
    </span>
  )
}