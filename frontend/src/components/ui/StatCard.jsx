import './StatCard.css'

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = 'blue',
  description
}) {
  return (
    <div className={`stat-card stat-${color}`}>

      <div className="stat-card-top">
        <span className="stat-title">
          {title}
        </span>

        <div className="stat-icon">
          {Icon && <Icon size={24} />}
        </div>
      </div>

      <h2 className="stat-value">
        {value ?? '—'}
      </h2>

      <p className="stat-description">
        {description}
      </p>

    </div>
  )
}