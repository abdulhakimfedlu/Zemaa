import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { messageOf } from '../../api/errors'
import { Button } from './Button'
import { Notice } from './Notice'

type ConfirmProps = {
  title: string
  children: ReactNode
  /** What the button does, such as "Publish". */
  action: string
  danger?: boolean
  onConfirm: () => Promise<unknown>
  onClose: () => void
}

/** Asks before something that is hard to undo. Closes by itself when it worked. */
export function Confirm({ title, children, action, danger, onConfirm, onClose }: ConfirmProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  async function confirm() {
    setBusy(true)
    setProblem('')
    try {
      await onConfirm()
      onClose()
    } catch (error) {
      setProblem(messageOf(error))
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onClose()
      }}
      className="max-h-[85dvh] w-[min(520px,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-line-strong bg-raised p-6 text-main backdrop:bg-overlay"
    >
      <h2 id={titleId} className="text-xl font-medium tracking-tight">
        {title}
      </h2>
      <div className="mt-2 leading-6 text-soft">{children}</div>
      {problem && (
        <div className="mt-4">
          <Notice tone="stopped" role="alert">
            {problem}
          </Notice>
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button look={danger ? 'danger' : 'main'} busy={busy} onClick={confirm}>
          {action}
        </Button>
      </div>
    </dialog>
  )
}
