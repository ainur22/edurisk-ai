import { useEffect, useRef, useId } from 'react'
import { X } from 'lucide-react'
import './Modal.css'

export default function Modal({
  isOpen = false,
  onClose,
  title,
  children,
  footer
}) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current

    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  return (
    <dialog
      ref={dialogRef}
      className="ui-modal"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose?.()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.()
        }
      }}
    >
      <div className="ui-modal-inner">

        <div className="ui-modal-header">

          <h2 id={titleId}>
            {title || 'Толық ақпарат'}
          </h2>

          <button
            type="button"
            className="ui-modal-close"
            onClick={onClose}
            aria-label="Терезені жабу"
          >
            <X size={24} />
          </button>

        </div>

        <div className="ui-modal-body">
          {children}
        </div>

        {footer && (
          <div className="ui-modal-footer">
            {footer}
          </div>
        )}

      </div>
    </dialog>
  )
}