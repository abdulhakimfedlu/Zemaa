import { useEffect, useState } from 'react'
import { endSession, myRequests, type SchoolRequest } from '../api/requestApi'
import { box, plainButton, textLink } from '../components/form/styles'
import { PageShell } from '../components/layout/PageShell'
import { OpenForm } from '../components/status/OpenForm'
import { RequestView } from '../components/status/RequestView'
import { links } from '../data/register'

export function RequestStatusPage() {
  /** null until the email is confirmed. */
  const [requests, setRequests] = useState<SchoolRequest[] | null>(null)
  const [number, setNumber] = useState(() => new URLSearchParams(window.location.search).get('number') ?? '')

  // Someone who confirmed their email a moment ago does not need a new code.
  useEffect(() => {
    void myRequests().then((own) => own.length > 0 && setRequests(own))
  }, [])

  const wanted = number.trim().toUpperCase()
  const chosen = requests?.length === 1 ? requests[0] : requests?.find((request) => request.number === wanted)

  function close() {
    endSession()
    setRequests(null)
    setNumber('')
  }

  const update = (changed: SchoolRequest) => setRequests((all) => all?.map((item) => (item.number === changed.number ? changed : item)) ?? null)

  return (
    <PageShell title="Check my request">
      <h1 className="text-[clamp(2rem,6vw,3rem)] font-medium leading-[1.12] tracking-[-0.03em]">Check my request</h1>
      {!requests && (
        <>
          <p className="mt-3 text-lg leading-7 text-main/70">Enter your email. We send you a code. You do not need your request number.</p>
          <OpenForm number={number} onNumber={setNumber} onOpen={setRequests} />
          {/* PREVIEW ONLY: remove with the preview backend. */}
          <p className="mt-4 text-center text-sm leading-6 text-main/60">
            Preview only. Try received@, checking@, question@, approved@, paid@, declined@ or two@ followed by school.example. See the{' '}
            <a href={links.emails} className={textLink}>
              email previews
            </a>
            .
          </p>
        </>
      )}

      {requests?.length === 0 && (
        <div className={`${box} mt-8`}>
          <p role="status" className="leading-7">
            There is no request for this email.
          </p>
          <a href={links.register} className={`${textLink} mt-3 inline-block`}>
            Register your school
          </a>
        </div>
      )}

      {requests && requests.length > 1 && !chosen && (
        <div className={`${box} mt-8`}>
          <h2 className="text-xl font-medium">Choose a request</h2>
          <ul className="mt-4 space-y-3">
            {requests.map((request) => (
              <li key={request.number}>
                <button type="button" onClick={() => setNumber(request.number)} className="flex min-h-14 w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-main/20 px-4 py-3 text-left hover:bg-main/10">
                  <span className="font-medium">{request.schoolName}</span>
                  <span className="text-sm text-main/60">
                    {request.number}, {request.status}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {chosen && <RequestView key={chosen.number} request={chosen} onChange={update} />}

      {requests && (
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          {chosen && requests.length > 1 && (
            <button type="button" onClick={() => setNumber('')} className={plainButton}>
              All my requests
            </button>
          )}
          <button type="button" onClick={close} className={plainButton}>
            Close and use another email
          </button>
        </div>
      )}
    </PageShell>
  )
}
