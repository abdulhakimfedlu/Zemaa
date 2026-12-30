import { useState } from 'react'
import { messageOf } from '../../api/errors'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { Notice } from './Notice'

type ConfirmDialogProps = {
  title: string
  /** Says what will happen. */
  text: string
  confirmLabel: string
  danger?: boolean
  onConfirm: () => Promise<void>
  onClose: () => void
}

export function ConfirmDialog({ title, text, confirmLabel, danger, onConfirm, onClose }: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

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
    <Dialog title={title} onClose={onClose}>
      <p className="mt-3 leading-6 text-soft">{text}</p>
      {problem && (
        <div className="mt-4">
          <Notice tone="stopped" role="alert">
            {problem}
          </Notice>
        </div>
      )}
      <div className="mt-7 flex flex-wrap justify-end gap-3">
        <Button onClick={onClose}>Cancel</Button>
        <Button look={danger ? 'danger' : 'main'} busy={busy} onClick={confirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  )
}
