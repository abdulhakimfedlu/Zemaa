import { useState, type FormEvent } from 'react'
import { openRequests, resendSeconds, sendStatusCode, type SchoolRequest } from '../../api/requestApi'
import { links } from '../../data/register'
import { emailProblem } from '../../lib/checks'
import { TextField } from '../form/Fields'
import { PreviewCode } from '../form/PreviewCode'
import { box, mainButton, plainButton, textLink } from '../form/styles'
import { useCountdown } from '../form/useCountdown'
import { useAction } from './useAction'

type OpenFormProps = { number: string; onNumber: (number: string) => void; onOpen: (requests: SchoolRequest[]) => void }

export function OpenForm({ number, onNumber, onOpen }: OpenFormProps) {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [preview, setPreview] = useState('')
  const [resendAt, setResendAt] = useState(0)
  const wait = useCountdown(resendAt)
  const { busy, message, setMessage, run } = useAction()

  const ask = () => {
    const wrong = emailProblem(email)
    if (wrong) return setMessage(wrong)
    void run(async () => {
      setPreview(await sendStatusCode(email))
      setCode('')
      setResendAt(Date.now() + resendSeconds * 1000)
    })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!preview) return ask()
    void run(async () => onOpen(await openRequests(email, code)))
  }

  return (
    <form noValidate onSubmit={submit} className={`${box} mt-8 space-y-5`}>
      <TextField
        id="status-email"
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(value) => {
          setEmail(value)
          setPreview('')
          setMessage('')
        }}
      />
      <TextField id="number" label="Request number (optional)" value={number} onChange={onNumber} autoComplete="off" placeholder="ZL-..." />
      {preview && (
        <>
          <p role="status" className="leading-6">
            If this email has a request, we sent a code. It works for 10 minutes.
          </p>
          <PreviewCode code={preview} />
          <TextField id="status-code" label="6 digit code" value={code} onChange={setCode} inputMode="numeric" maxLength={6} autoComplete="one-time-code" />
        </>
      )}
      <p role="alert" className="text-error empty:hidden">
        {message}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={busy} className={mainButton}>
          {busy ? 'Please wait...' : preview ? 'Show my request' : 'Send me a code'}
        </button>
        {preview && (
          <button type="button" disabled={busy || wait > 0} onClick={ask} className={plainButton}>
            {wait > 0 ? `Send again in ${wait} s` : 'Send again'}
          </button>
        )}
      </div>
      <p>
        <a href={links.contact} className={`${textLink} inline-block py-2`}>
          I no longer have this email
        </a>
      </p>
    </form>
  )
}
