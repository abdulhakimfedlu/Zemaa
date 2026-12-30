import { useState, type FormEvent } from 'react'
import { cancelRequest, markAccountSetUp, pretendPayment, previewStatus, sendReply, type RequestStatus, type SchoolRequest } from '../../api/requestApi'
import { links } from '../../data/register'
import { emptyAnswers, saveDraft } from '../../lib/draft'
import { forgetMine, getMine } from '../../lib/myRequest'
import { box, input, mainButton, plainButton, textLink } from '../form/styles'
import { LicenseUpload } from '../register/LicenseUpload'
import { Timeline } from './Timeline'
import { useAction } from './useAction'

const next: Record<RequestStatus, string> = {
  Received: 'We will check your license. You do not need to do anything.',
  Checking: 'We may call you on the number you gave us.',
  'Question for you': 'It is your turn: answer the question below. Then we continue checking.',
  Approved: 'It is your turn: pay to start your school.',
  Paid: 'We received your payment. It is your turn to use your account.',
  Declined: 'We could not approve this request. You can fix it and send it again.',
  Cancelled: 'You cancelled this request. We will not check it.',
}

const statuses = Object.keys(next) as RequestStatus[]

type ViewProps = { request: SchoolRequest; onChange: (request: SchoolRequest) => void }

function Reply({ request, onChange }: ViewProps) {
  const [reply, setReply] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const { busy, message, setMessage, run } = useAction()

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!reply.trim()) return setMessage('Write your reply first.')
    void run(async () => onChange(await sendReply(request.number, reply, file)))
  }

  return (
    <form noValidate onSubmit={submit} className="mt-5">
      <p className="rounded-2xl border border-main/20 p-4 leading-6">{request.question}</p>
      <label htmlFor="reply" className="mb-2 mt-5 block font-medium">
        Your reply
      </label>
      <textarea id="reply" rows={4} value={reply} onChange={(event) => setReply(event.target.value)} className={input(message)} />
      <div className="mt-4">
        <LicenseUpload label="Add a file (optional)" file={file} onChange={setFile} />
      </div>
      <p role="alert" className="mt-2 text-sm text-error empty:hidden">
        {message}
      </p>
      <button type="submit" disabled={busy} className={`${mainButton} mt-4`}>
        {busy ? 'Sending...' : 'Send reply'}
      </button>
    </form>
  )
}

function Payment({ request, onChange }: ViewProps) {
  const [paying, setPaying] = useState(false)
  const { busy, message, run } = useAction()

  return (
    <div className="mt-5 rounded-2xl border border-main/20 p-5">
      <p className="text-main/70">Amount to pay</p>
      <p className="mt-1 text-4xl font-medium tracking-[-0.03em]">
        {request.amount?.toLocaleString('en')} Birr <span className="text-base text-main/60">per month</span>
      </p>
      {paying ? (
        <div className="mt-4 rounded-xl border border-dashed border-main/40 p-4">
          <p className="leading-6">Preview only: Chapa is not connected and no money moves.</p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button type="button" disabled={busy} onClick={() => run(async () => onChange(await pretendPayment(request.number)))} className={mainButton}>
              {busy ? 'Please wait...' : 'Pretend the payment worked'}
            </button>
            <button type="button" onClick={() => setPaying(false)} className={plainButton}>
              Go back
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setPaying(true)} className={`${mainButton} mt-4`}>
          Pay with Chapa
        </button>
      )}
      <p role="alert" className="mt-2 text-sm text-error empty:hidden">
        {message}
      </p>
    </div>
  )
}

function Cancel({ request, onChange }: ViewProps) {
  const [asking, setAsking] = useState(false)
  const { busy, message, run } = useAction()

  const cancel = () =>
    run(async () => {
      const cancelled = await cancelRequest(request.number)
      if (getMine() === request.number) forgetMine()
      onChange(cancelled)
    })

  return (
    <div className="mt-8 border-t border-main/10 pt-5">
      {asking ? (
        <div role="group" aria-label="Confirm cancel">
          <p className="leading-6">Cancel the request for {request.schoolName}? You cannot undo this.</p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button type="button" disabled={busy} onClick={cancel} className={`${plainButton} !border-error text-error`}>
              {busy ? 'Please wait...' : 'Yes, cancel it'}
            </button>
            <button type="button" onClick={() => setAsking(false)} className={plainButton}>
              Keep my request
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setAsking(true)} className={`${textLink} min-h-11`}>
          Cancel my request
        </button>
      )}
      <p role="alert" className="text-sm text-error empty:hidden">
        {message}
      </p>
    </div>
  )
}

export function RequestView({ request, onChange }: ViewProps) {
  const { status } = request

  function sendAgain() {
    // Only the typed answers go into the new form. The license file is chosen again.
    const keys = Object.keys(emptyAnswers) as (keyof typeof emptyAnswers)[]
    saveDraft(Object.fromEntries(keys.map((key) => [key, request[key]])) as typeof emptyAnswers, 1)
    window.location.assign(`${links.register}?again=1`)
  }

  async function setUp() {
    await markAccountSetUp(request.number)
    window.location.assign(links.setup)
  }

  return (
    <>
      <div className={`${box} mt-8`}>
        <p className="text-main/60">{request.number}</p>
        <h2 className="text-2xl font-medium tracking-[-0.02em]">{request.schoolName}</h2>
        <Timeline request={request} />
        <div role="status" className="mt-6">
          <p className="text-sm text-main/60">What happens next</p>
          <p className="mt-1 text-lg leading-7">{next[status]}</p>
        </div>

        {status === 'Question for you' && <Reply request={request} onChange={onChange} />}
        {request.reply && (
          <p className="mt-5 rounded-2xl border border-main/10 p-4 leading-6">
            <span className="block text-sm text-main/60">Your reply{request.replyFile ? `, with ${request.replyFile}` : ''}</span>
            {request.reply}
          </p>
        )}
        {status === 'Approved' && <Payment request={request} onChange={onChange} />}
        {status === 'Declined' && (
          <>
            <p className="mt-4 rounded-2xl border border-error p-4 leading-6">
              <strong className="font-medium">Reason:</strong> {request.declineReason}
            </p>
            <button type="button" onClick={sendAgain} className={`${mainButton} mt-4`}>
              Fix and send again
            </button>
          </>
        )}
        {status === 'Paid' &&
          (request.accountReady ? (
            <a href={links.login} className={`${mainButton} mt-5`}>
              Log in
            </a>
          ) : (
            <button type="button" onClick={setUp} className={`${mainButton} mt-5`}>
              Set up your account
            </button>
          ))}
        {status === 'Cancelled' && (
          <a href={`${links.register}?again=1`} className={`${mainButton} mt-5`}>
            Register your school
          </a>
        )}
        {(['Received', 'Checking', 'Question for you', 'Approved'] as RequestStatus[]).includes(status) && (
          <Cancel request={request} onChange={onChange} />
        )}
      </div>

      {/* PREVIEW ONLY: remove with the preview backend. */}
      <label className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-main/60">
        Preview only, set the status:
        <select
          value={status}
          onChange={async (event) => onChange(await previewStatus(request.number, event.target.value as RequestStatus))}
          className="min-h-11 rounded-lg border border-main/20 bg-raised px-2 text-main"
        >
          {statuses.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
    </>
  )
}
