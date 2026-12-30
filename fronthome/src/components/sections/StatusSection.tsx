import { useState, type FormEvent } from 'react'
import { checkStatus, sendLostCode, sendReply, type PublicStatus, type RequestStatus } from '../../api/requestApi'
import { links } from '../../data/register'
import { statusCheck } from '../../data/sections'
import { emailProblem } from '../../lib/checks'
import { getMine } from '../../lib/myRequest'
import { TextField } from '../form/Fields'
import { box, input, mainButton, plainButton, textLink } from '../form/styles'
import { useAction } from '../form/useAction'
import { Section } from '../ui/Section'

const next: Record<RequestStatus, string> = {
  Received: 'We will check your license. You do not need to do anything.',
  Checking: 'We may call you on the number you gave us.',
  'Question for you': 'Please answer the question below.',
  Approved: 'Your school is approved. We sent the setup link to your email.',
  Declined: 'We could not approve this request. To apply again, fix what is written above and send the registration form once more.',
}

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

function Result({ found, code, onChange }: { found: PublicStatus; code: string; onChange: (found: PublicStatus) => void }) {
  const [reply, setReply] = useState('')
  const { busy, message, setMessage, run } = useAction()

  function send(event: FormEvent) {
    event.preventDefault()
    if (!reply.trim()) return setMessage('Write your reply first.')
    void run(async () => {
      onChange(await sendReply(code, reply))
      setReply('')
    })
  }

  return (
    <div className="mt-6 border-t border-main/10 pt-6">
      <h3 className="break-words text-2xl font-medium tracking-[-0.02em]">{found.schoolName}</h3>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-main/60">Date sent</dt>
          <dd>{day.format(new Date(found.sentAt))}</dd>
        </div>
        <div>
          <dt className="text-sm text-main/60">Current status</dt>
          <dd className="font-medium">{found.status}</dd>
        </div>
      </dl>
      {found.status === 'Declined' && found.declineReason && (
        <p className="mt-4 rounded-2xl border border-error p-4 leading-6">
          <strong className="font-medium">Reason:</strong> {found.declineReason}
        </p>
      )}
      <p className="mt-4 text-sm text-main/60">What happens next</p>
      <p className="mt-1 text-lg leading-7">{next[found.status]}</p>

      {found.status === 'Question for you' && (
        <form noValidate onSubmit={send} className="mt-4">
          <p className="rounded-2xl border border-main/20 p-4 leading-6">{found.question}</p>
          <label htmlFor="reply" className="mb-2 mt-4 block font-medium">
            Your reply
          </label>
          <textarea id="reply" rows={4} maxLength={1000} value={reply} onChange={(event) => setReply(event.target.value)} className={input(message)} />
          <p role="alert" className="mt-2 text-sm text-error empty:hidden">
            {message}
          </p>
          <button type="submit" disabled={busy} className={`${mainButton} mt-4`}>
            {busy ? 'Sending...' : 'Send reply'}
          </button>
        </form>
      )}
      {found.status === 'Declined' && (
        <a href={`${links.register}?again=1`} className={`${plainButton} mt-4`}>
          Apply again
        </a>
      )}
    </div>
  )
}

function LostCode() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const { busy, message, setMessage, run } = useAction()

  function submit(event: FormEvent) {
    event.preventDefault()
    const wrong = emailProblem(email)
    if (wrong) return setMessage(wrong)
    void run(async () => {
      await sendLostCode(email)
      setSent(true)
    })
  }

  return (
    <form noValidate onSubmit={submit} className="mt-4 space-y-4">
      <TextField id="lost-email" label="Your email" type="email" autoComplete="email" value={email} error={message || undefined} onChange={(value) => {
        setEmail(value)
        setMessage('')
        setSent(false)
      }} />
      <button type="submit" disabled={busy} className={plainButton}>
        {busy ? 'Please wait...' : 'Send my code'}
      </button>
      <p role="status" className="leading-6 empty:hidden">
        {sent ? 'If this email has a request, we will send the code.' : ''}
      </p>
    </form>
  )
}

export function StatusSection() {
  const [code, setCode] = useState('')
  const [result, setResult] = useState<{ code: string; found: PublicStatus } | null>(null)
  const [lost, setLost] = useState(false)
  const [mine] = useState(getMine)
  const { busy, message, setMessage, run } = useAction()

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!code.trim()) return setMessage('Enter your code.')
    setResult(null)
    // Checked every time, so a change by the platform shows at once.
    void run(async () => setResult({ code, found: await checkStatus(code) }))
  }

  return (
    <Section id="status" label={statusCheck.label} title={statusCheck.title} description={statusCheck.description}>
      <div className={`${box} mx-auto max-w-[640px]`}>
        <form noValidate onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <TextField
              id="status-code"
              label="Registration code"
              placeholder="ZL-XXXX-XXXX"
              autoComplete="off"
              autoCapitalize="characters"
              value={code}
              onChange={(value) => {
                setCode(value)
                setMessage('')
              }}
            />
          </div>
          <button type="submit" disabled={busy} className={mainButton}>
            {busy ? 'Please wait...' : 'Check status'}
          </button>
        </form>
        {mine && code !== mine && (
          <button type="button" onClick={() => setCode(mine)} className={`${textLink} mt-3 min-h-11`}>
            Use the code from this browser: {mine}
          </button>
        )}
        <p role="alert" className="mt-3 text-error empty:hidden">
          {message}
        </p>
        <div aria-live="polite">
          {result && <Result key={result.code} found={result.found} code={result.code} onChange={(found) => setResult({ code: result.code, found })} />}
        </div>
        <button type="button" aria-expanded={lost} onClick={() => setLost(!lost)} className={`${textLink} mt-4 min-h-11`}>
          Lost your code?
        </button>
        {lost && <LostCode />}
      </div>
    </Section>
  )
}
