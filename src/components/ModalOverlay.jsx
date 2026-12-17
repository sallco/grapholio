import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

export default function ModalOverlay({ children, label, onClose }) {
  const dialogRef = useRef(null)
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const opener = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (opener?.isConnected) opener.focus()
    }
  }, [])

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-label={label}
      data-nodepanel
      className="portfolio-modal m-auto max-h-[92dvh] max-w-[92vw] overflow-auto rounded-md bg-transparent"
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      onClick={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div>{children}</div>
    </dialog>,
    document.body,
  )
}
