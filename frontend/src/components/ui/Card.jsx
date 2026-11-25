import './Card.css'

export default function Card({
  title,
  subtitle,
  children,
  actions,
  className = ''
}) {
  return (
    <section className={`ui-card ${className}`}>

      {(title || subtitle || actions) && (
        <div className="ui-card-header">

          <div>
            {title && (
              <h2 className="ui-card-title">
                {title}
              </h2>
            )}

            {subtitle && (
              <p className="ui-card-subtitle">
                {subtitle}
              </p>
            )}
          </div>

          {actions && (
            <div className="ui-card-actions">
              {actions}
            </div>
          )}

        </div>
      )}

      <div className="ui-card-content">
        {children}
      </div>

    </section>
  )
}