import { LoaderCircle } from 'lucide-react'
import './LoadingState.css'

export default function LoadingState({
  message = 'Деректер жүктелуде...',
  description = 'Біраз күте тұрыңыз'
}) {
  return (
    <div
      className="ui-loading"
      role="status"
      aria-live="polite"
    >

      <div className="ui-loading-icon">
        <LoaderCircle
          size={42}
          aria-hidden="true"
        />
      </div>

      <h3>{message}</h3>

      {description && (
        <p>{description}</p>
      )}

    </div>
  )
}