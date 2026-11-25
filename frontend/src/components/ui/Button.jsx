import './Button.css'

export default function Button({
  children,
  variant = 'primary',
  icon: Icon,
  type = 'button',
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`ui-button ui-button-${variant} ${className}`}
      {...props}
    >
      {Icon && <Icon size={18} aria-hidden="true" />}

      {children}
    </button>
  )
}