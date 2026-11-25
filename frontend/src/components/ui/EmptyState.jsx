import { FolderOpen } from 'lucide-react'
import Button from './Button'
import './EmptyState.css'

export default function EmptyState({
  title = 'Әзірге деректер жоқ',
  description = 'Деректер қосылғаннан кейін осы жерде көрсетіледі.',
  icon: Icon = FolderOpen,
  actionLabel,
  onAction
}) {
  return (
    <div className="ui-empty-state">

      <div className="ui-empty-icon">
        <Icon size={38} aria-hidden="true" />
      </div>

      <h3>{title}</h3>

      {description && (
        <p>{description}</p>
      )}

      {actionLabel && onAction && (
        <Button onClick={onAction}>
          {actionLabel}
        </Button>
      )}

    </div>
  )
}