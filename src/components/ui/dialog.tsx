'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { headingVariants } from './variant-styles'

type DialogProps = {
  open: boolean
  // Called when the dialog closes itself: Esc, or a click on the backdrop.
  onClose: () => void
  title: string
  children: ReactNode
}

// A pop-up panel built on the browser's <dialog>. showModal() gives a backdrop,
// keeps keyboard focus inside, and closes on Esc; this keeps the browser's open
// state in step with the `open` prop.

export function Dialog({ open, onClose, title, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // A click on the dialog element itself (not its contents) is a click on the
      // backdrop around the panel.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border border-green-900 bg-zinc-900 p-0 text-zinc-100 backdrop:bg-black/70"
    >
      <div className="p-4">
        <h2 id={titleId} className={`${headingVariants.section} mb-4`}>
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}
