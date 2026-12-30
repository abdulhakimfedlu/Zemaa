import { useState, type FormEvent } from 'react'
import { RequestError, openRequest, resendSeconds, sendReply, sendStatusCode, type SchoolRequest } from '../api/requestApi'
import { TextField } from '../components/form/Fields'
import { PreviewCode } from '../components/form/PreviewCode'
import { box, input, mainButton, plainButton } from '../components/form/styles'
import { useCountdown } from '../components/form/useCountdown'
import { PageShell } from '../components/layout/PageShell'
import { links } from '../data/register'
import { clock } from '../lib/checks'
import { emptyAnswers, saveDraft } from '../lib/draft'

function useAction() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function run(work: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await work()
    } catch (error) {
      const later = error instanceof RequestError && error.retryAt
      setMessage(`${(error as Error).message}${later ? ` Try again at ${clock(later)}.` : ''}`)
    }
    setBusy(false)
  }
  return { busy, message, setMessage, run }
}

function OpenForm({ onOpen }: { onOpen: (request: SchoolRequest) => void }) {
  const [number, setNumber] = useState(() => new URLSearchParams(window.location.search).get('number') ?? '')
  const [asked, setAsked] = useState(false)
  const [code, setCode] = useState('')
  const [preview, setPreview] = useState('')
  const [resendAt, setResendAt] = useState(0)
  const wait = useCountdown(resendAt)
  const { busy, message, setMessage, run } = useAction()

  const ask = () => {
    if (!number.trim()) return setMessage('Enter your request number.')
    void run(async () => {
      setPreview((await sendStatusCode(number)) ?? '')
      setAsked(true)
      setCode('')
      setResendAt(Date.now() + resendSeconds * 1000)
    })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!asked) return ask()
    void run(async () => onOpen(await openRequest(number, code)))
  }

  return (
    <form noValidate onSubmit={submit} className={`${box} mt-8 space-y-5`}>
      <TextField
        id="number"
        label="Request number"
        value={number}
        onChange={(value) => {
          setNumber(value)
          setAsked(false)
          setPreview('')
        }}
        autoComplete="off"
        placeholder="ZL-..."
      />
      {asked && (
        <>
          <p role="status" className="leading-6">
            If this number exists, we sent a code to the email on the request.
          </p>
          {preview && <PreviewCode code={preview} />}
          <TextField id="status-code" label="Code from the email" value={code} onChange={setCode} inputMode="numeric" maxLength={6} autoComplete="one-time-code" />
        </>
      )}
      <p role="alert" className="text-error empty:hidden">
        {message}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={busy} className={mainButton}>
          {busy ? 'Please wait...' : asked ? 'Open my request' : 'Send me a code'}
        </button>
        {asked && (
          <button type="button" disabled={busy || wait > 0} onClick={ask} className={plainButton}>
            {wait > 0 ? `Send again in ${wait} s` : 'Send again'}
          </button>
        )}
      </div>
    </form>
  )
}

const explain: Record<SchoolRequest['status'], string> = {
  Received: 'We have your request and will start checking it.',
  Checking: 'We are checking your license and details.',
  'Question for you': 'We need an answer from you before we can continue.',
  Approved: 'Your school is approved. We will invite you by email as its first admin.',
  Declined: 'We could not approve this request.',
}

function RequestView({ request, onChange }: { request: SchoolRequest; onChange: (request: SchoolRequest) => void }) {
  const [reply, setReply] = useState('')
  const { busy, message, setMessage, run } = useAction()
  const stages = ['Received', 'Checking', ...(request.status === 'Question for you' ? ['Question for you'] : []), request.status === 'Declined' ? 'Declined' : 'Approved']
  const at = stages.indexOf(request.status)

  function applyAgain() {
    // Only the typed answers go into the new form, not the old number, status or reason.
    const keys = Object.keys(emptyAnswers) as (keyof typeof emptyAnswers)[]
    const answers = Object.fromEntries(keys.map((key) => [key, request[key]])) as typeof emptyAnswers
    saveDraft(answers, 1)
    window.location.assign(links.register)
  }

  return (
    <div className={`${box} mt-8`}>
      <p className="text-main/60">{request.number}</p>
      <h2 className="text-2xl font-medium tracking-[-0.02em]">{request.schoolName}</h2>
      <ol aria-label="Request progress" className="mt-6 space-y-3">
        {stages.map((stage, index) => (
          <li key={stage} aria-current={index === at ? 'step' : undefined} className={`flex items-center gap-3 ${index > at ? 'text-main/40' : ''}`}>
            <span className={`h-3 w-3 shrink-0 rounded-full border-2 ${index > at ? 'border-main/30' : 'border-main'} ${index === at ? 'bg-main' : ''}`} />
            <span className={index === at ? 'font-medium' : ''}>{stage}</span>
          </li>
        ))}
      </ol>
      <p role="status" className="mt-6 leading-7">
        {explain[request.status]}
      </p>

      {request.status === 'Question for you' && (
        <form
          noValidate
          className="mt-5"
          onSubmit={(event) => {
            event.preventDefault()
            if (!reply.trim()) return setMessage('Write your reply first.')
            void run(async () => onChange(await sendReply(request.number, reply)))
          }}
        >
          <p className="rounded-2xl border border-main/20 p-4 leading-6">{request.question}</p>
          <label htmlFor="reply" className="mb-2 mt-5 block font-medium">
            Your reply
          </label>
          <textarea id="reply" rows={4} value={reply} aria-invalid={message ? true : undefined} onChange={(event) => setReply(event.target.value)} className={input(message)} />
          <p role="alert" className="mt-1.5 text-sm text-error empty:hidden">
            {message}
          </p>
          <button type="submit" disabled={busy} className={`${mainButton} mt-4`}>
            {busy ? 'Sending...' : 'Send reply'}
          </button>
        </form>
      )}
      {request.reply && (
        <p className="mt-5 rounded-2xl border border-main/10 p-4 leading-6">
          <span className="block text-sm text-main/60">Your reply</span>
          {request.reply}
        </p>
      )}
      {request.status === 'Declined' && (
        <>
          <p className="mt-4 rounded-2xl border border-error p-4 leading-6">
            <strong className="font-medium">Reason:</strong> {request.declineReason}
          </p>
          <p className="mt-4 leading-6 text-main/70">Fix this, then apply again. Your answers are filled in for you.</p>
          <button type="button" onClick={applyAgain} className={`${mainButton} mt-4`}>
            Apply again
          </button>
        </>
      )}
    </div>
  )
}

export function RequestStatusPage() {
  const [request, setRequest] = useState<SchoolRequest | null>(null)

  return (
    <PageShell title="Check my request">
      <h1 className="text-[clamp(2rem,6vw,3rem)] font-medium leading-[1.12] tracking-[-0.03em]">Check my request</h1>
      <p className="mt-3 text-lg leading-7 text-main/70">Enter your request number. We send a code to the same email.</p>
      {request ? <RequestView request={request} onChange={setRequest} /> : <OpenForm onOpen={setRequest} />}
      {/* PREVIEW ONLY: remove with the preview backend. */}
      {!request && (
        <p className="mt-4 text-center text-sm leading-6 text-main/60">
          Preview only: try ZL-SAMPLE1 to ZL-SAMPLE5 to see each status.
        </p>
      )}
    </PageShell>
  )
}
