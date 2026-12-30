import { useEffect, useRef, type ReactNode } from 'react'

type DialogProps = { title: string; onClose: () => void; children: ReactNode }

/** The browser keeps keyboard focus inside, and Escape closes it. */
export function Dialog({ title, onClose, children }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto max-h-[90dvh] w-[min(520px,calc(100vw-2rem))] overflow-y-auto rounded-3xl border border-line-strong bg-raised p-6 text-main backdrop:bg-overlay sm:p-8"
    >
      <h2 id="dialog-title" className="text-2xl font-medium tracking-[-0.02em]">
        {title}
      </h2>
      {children}
    </dialog>
  )
}
