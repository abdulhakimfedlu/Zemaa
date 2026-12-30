import { useState } from 'react'
import { RequestError, confirmCode, resendSeconds, sendCode, type Contact } from '../../api/requestApi'
import { clock } from '../../lib/checks'
import { PreviewCode } from '../form/PreviewCode'
import { input, plainButton } from '../form/styles'
import { useCountdown } from '../form/useCountdown'

type ConfirmContactProps = {
  kind: Contact
  value: string
  confirmed: boolean
  /** Says why the value cannot receive a code yet. */
  problem: () => string | undefined
  error?: string
  onConfirmed: () => void
}

/** Sends a code to the email or phone and checks what the visitor types. */
export function ConfirmContact({ kind, value, confirmed, problem, error, onConfirmed }: ConfirmContactProps) {
  const [code, setCode] = useState('')
  const [typed, setTyped] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [resendAt, setResendAt] = useState(0)
  const wait = useCountdown(resendAt)
  const name = kind === 'email' ? 'email' : 'mobile number'
  const id = `code-${kind}`

  async function run(work: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await work()
    } catch (failure) {
      const later = failure instanceof RequestError && failure.retryAt
      if (later) setResendAt(later)
      setMessage(`${(failure as Error).message}${later ? ` Try again at ${clock(later)}.` : ''}`)
    }
    setBusy(false)
  }

  const send = () => {
    const wrong = problem()
    if (wrong) return setMessage(wrong)
    void run(async () => {
      setCode(await sendCode(kind, value))
      setTyped('')
      setResendAt(Date.now() + resendSeconds * 1000)
    })
  }

  const confirm = () =>
    void run(async () => {
      await confirmCode(kind, value, typed)
      onConfirmed()
    })

  if (confirmed) {
    return (
      <p role="status" className="mt-2 text-sm font-medium">
        ✓ Your {name} is confirmed.
      </p>
    )
  }

  return (
    <div className="mt-3 space-y-3">
      {code && <PreviewCode code={code} />}
      {code && (
        <div>
          <label htmlFor={id} className="mb-2 block text-sm font-medium">
            Code sent to your {name}
          </label>
          <div className="flex gap-2">
            <input
              id={id}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return
                event.preventDefault()
                confirm()
              }}
              className={`${input()} min-w-0`}
            />
            <button type="button" disabled={busy} onClick={confirm} className={plainButton}>
              Confirm
            </button>
          </div>
        </div>
      )}
      <button type="button" disabled={busy || wait > 0} onClick={send} className={`${plainButton} !min-h-11 !px-5 text-sm`}>
        {wait > 0 ? `Send again in ${wait} s` : code ? 'Send again' : `Send code to my ${name}`}
      </button>
      <p role="alert" className="text-sm text-error empty:hidden">
        {message || error}
      </p>
    </div>
  )
}
