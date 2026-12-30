import { useEffect, useRef, useState, type FormEvent } from 'react'
import { RequestError, isConfirmed, myRequests, resetPreview, sendDispute, sendRequest, type Answers } from '../api/requestApi'
import { SelectField, TextField } from '../components/form/Fields'
import { box, mainButton, plainButton, textLink } from '../components/form/styles'
import { PageShell } from '../components/layout/PageShell'
import { ConfirmContact } from '../components/register/ConfirmContact'
import { LicenseUpload } from '../components/register/LicenseUpload'
import { Summary } from '../components/register/Summary'
import { validate, type Errors } from '../components/register/validate'
import { levels, links, positions, schoolTypes, stepNames } from '../data/register'
import { clock, emailProblem, phoneProblem } from '../lib/checks'
import { clearDraft, loadDraft, saveDraft } from '../lib/draft'
import { forgetMine, getMine, saveMine } from '../lib/myRequest'

type TextKey = Exclude<keyof Answers, 'levels'>

/** After a reload the file and the confirmations are gone, so never start past the step that needs them. */
function startingDraft() {
  const draft = loadDraft()
  return { ...draft, step: Math.min(draft.step, 1) }
}

export function RegisterSchoolPage() {
  // "Fix and send again" goes straight to the form.
  const [mine] = useState(() => (new URLSearchParams(window.location.search).has('again') ? null : getMine()))
  const [another, setAnother] = useState(false)
  const [mineName, setMineName] = useState('')

  // The name is shown only to someone who has confirmed the email of that request.
  useEffect(() => {
    if (mine) void myRequests().then((own) => setMineName(own.find((request) => request.number === mine)?.schoolName ?? ''))
  }, [mine])

  const [start] = useState(startingDraft)
  const [answers, setAnswers] = useState(start.answers)
  const [step, setStep] = useState(start.step)
  const [file, setFile] = useState<File | null>(null)
  const [allowed, setAllowed] = useState(false)
  const [terms, setTerms] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [botField, setBotField] = useState('')
  const [sending, setSending] = useState(false)
  const [failure, setFailure] = useState<RequestError | null>(null)
  const [done, setDone] = useState<{ number?: string } | null>(null)
  // Also stops a second click that arrives before the button is redrawn.
  const busy = useRef(false)
  const form = useRef<HTMLFormElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  // Redraws after a code is confirmed.
  const [, setConfirmations] = useState(0)
  const confirmed = () => {
    setConfirmations((count) => count + 1)
    setErrors((current) => ({ ...current, email: undefined, mobile: undefined }))
  }

  useEffect(() => {
    if (!done) saveDraft(answers, step)
  }, [answers, step, done])

  useEffect(() => {
    if (!moved.current) return
    window.scrollTo({ top: 0 })
    heading.current?.focus({ preventScroll: true })
  }, [step, done])

  function go(next: number) {
    moved.current = true
    setErrors({})
    setFailure(null)
    setStep(next)
  }

  function set(key: keyof Answers, value: string | string[]) {
    setAnswers((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
    setFailure(null)
  }

  const text = (key: TextKey, label: string) => ({ id: key, label, value: answers[key], error: errors[key], onChange: (value: string) => set(key, value) })

  function showErrors(found: Errors) {
    setErrors(found)
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy.current) return
    const found = validate(step, answers, file, allowed, terms)
    if (Object.keys(found).length > 0) return showErrors(found)
    if (step < 3) return go(step + 1)

    for (let earlier = 0; earlier < 3; earlier += 1) {
      const missing = validate(earlier, answers, file, allowed, terms)
      if (Object.keys(missing).length > 0) {
        go(earlier)
        return showErrors(missing)
      }
    }
    await run(async () => {
      const number = await sendRequest(answers, file!, botField)
      clearDraft()
      // Only the number is remembered. A bot's made up number is not.
      if (!botField) saveMine(number)
      moved.current = true
      setDone({ number })
    })
  }

  async function run(work: () => Promise<void>) {
    if (busy.current) return
    busy.current = true
    setSending(true)
    setFailure(null)
    try {
      await work()
    } catch (error) {
      setFailure(error instanceof RequestError ? error : new RequestError('Something went wrong. Try again.'))
    }
    busy.current = false
    setSending(false)
  }

  const report = () =>
    run(async () => {
      await sendDispute(answers)
      clearDraft()
      moved.current = true
      setDone({})
    })

  if (done) {
    return (
      <PageShell title="Register your school">
        <div className={`${box} text-center`}>
          <h1 ref={heading} tabIndex={-1} className="text-3xl font-medium tracking-[-0.03em] outline-none sm:text-4xl">
            {done.number ? 'We received your request' : 'We received your report'}
          </h1>
          {done.number ? (
            <>
              <p className="mt-6 text-main/70">Your request number</p>
              <p className="mt-1 text-3xl font-medium tracking-widest">{done.number}</p>
              <p className="mt-6 leading-7">We will check your license and call your school.</p>
              <p className="mt-2 text-sm text-main/60">Keep this number. You need it to check your request.</p>
            </>
          ) : (
            <p className="mt-6 leading-7">The first request was not changed. We will look into it and contact you by email.</p>
          )}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={done.number ? `${links.status}?number=${done.number}` : links.status} className={mainButton}>
              Check my request
            </a>
            <a href="/" className={plainButton}>
              Back to home
            </a>
          </div>
        </div>
      </PageShell>
    )
  }

  return (
    <PageShell title="Register your school">
      <h1 className="text-[clamp(2rem,6vw,3rem)] font-medium leading-[1.12] tracking-[-0.03em]">Register your school</h1>
      <p className="mt-3 text-lg leading-7 text-main/70">Bring your students, parents and teachers into one place.</p>
      <p className="mt-2 font-medium">About 5 minutes. You pay only after we approve your school.</p>

      {mine && !another ? (
        <div className={`${box} mt-8`}>
          <h2 className="text-2xl font-medium tracking-[-0.02em]">
            {mineName ? `You sent a request for ${mineName}` : 'You already sent a request'}
          </h2>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href={`${links.status}?number=${mine}`} className={mainButton}>
              Check my request
            </a>
            <button type="button" onClick={() => setAnother(true)} className={plainButton}>
              Register a different school
            </button>
          </div>
        </div>
      ) : (
        <>
      <p className="mt-6 rounded-2xl border border-main/15 px-4 py-3">
        Already sent a request?{' '}
        <a href={links.status} className={textLink}>
          Check it here.
        </a>
      </p>

      <ol aria-label="Progress" className="mt-8 grid grid-cols-4 gap-2">
        {stepNames.map((name, index) => (
          <li key={name} aria-current={index === step ? 'step' : undefined}>
            <span className={`block h-1.5 rounded-full ${index <= step ? 'bg-main' : 'bg-main/15'}`} />
            <span className={`mt-2 block text-xs leading-4 sm:text-sm ${index === step ? 'font-medium' : 'text-main/60'}`}>
              {index + 1}. {name}
            </span>
          </li>
        ))}
      </ol>

      <form ref={form} noValidate onSubmit={submit} className={`${box} mt-8`}>
        <h2 ref={heading} tabIndex={-1} className="mb-6 text-2xl font-medium tracking-[-0.02em] outline-none">
          Step {step + 1} of 4: {stepNames[step]}
        </h2>

        {step === 0 && (
          <div className="grid items-start gap-5 sm:grid-cols-2">
            <TextField {...text('schoolName', 'School name')} autoComplete="organization" />
            <SelectField {...text('schoolType', 'School type')} options={schoolTypes} />
            <fieldset className="sm:col-span-2" aria-describedby={errors.levels ? 'levels-note' : undefined}>
              <legend className="mb-2 font-medium">Levels</legend>
              <div className="flex flex-wrap gap-2">
                {levels.map((level) => (
                  <label key={level} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-main/20 px-4">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[rgb(var(--main))]"
                      aria-invalid={errors.levels ? true : undefined}
                      checked={answers.levels.includes(level)}
                      onChange={(event) => set('levels', event.target.checked ? [...answers.levels, level] : answers.levels.filter((item) => item !== level))}
                    />
                    {level}
                  </label>
                ))}
              </div>
              {errors.levels && (
                <p id="levels-note" className="mt-1.5 text-sm text-error">
                  {errors.levels}
                </p>
              )}
            </fieldset>
            <TextField {...text('city', 'City')} autoComplete="address-level2" />
            <TextField {...text('area', 'Sub-city or area')} autoComplete="address-level3" />
            <TextField {...text('schoolPhone', 'School phone')} type="tel" autoComplete="tel" />
            <TextField {...text('website', 'Website or social page')} hint="You can leave this empty." autoComplete="url" />
          </div>
        )}

        {step === 1 && (
          <div className="grid items-start gap-5 sm:grid-cols-2">
            <TextField {...text('students', 'Number of students')} inputMode="numeric" />
            <TextField {...text('teachers', 'Number of teachers')} inputMode="numeric" />
            <TextField {...text('licenseNumber', 'License number')} />
            <LicenseUpload
              file={file}
              error={errors.license}
              onChange={(next) => {
                setFile(next)
                setErrors((current) => ({ ...current, license: undefined }))
              }}
            />
          </div>
        )}

        {step === 2 && (
          <div className="grid items-start gap-5 sm:grid-cols-2">
            <TextField {...text('fullName', 'Full name')} autoComplete="name" />
            <SelectField {...text('position', 'Position')} options={positions} />
            <div>
              <TextField {...text('email', 'Work email')} type="email" autoComplete="email" />
              <ConfirmContact
                key={answers.email}
                kind="email"
                value={answers.email}
                confirmed={isConfirmed('email', answers.email)}
                problem={() => emailProblem(answers.email)}
                onConfirmed={confirmed}
              />
            </div>
            <div>
              <TextField {...text('mobile', 'Mobile number')} type="tel" autoComplete="tel" />
              <ConfirmContact
                key={answers.mobile}
                kind="phone"
                value={answers.mobile}
                confirmed={isConfirmed('phone', answers.mobile)}
                problem={() => phoneProblem(answers.mobile)}
                onConfirmed={confirmed}
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <>
            <Summary answers={answers} fileName={file?.name ?? 'Not chosen'} onEdit={go} />
            <div className="mt-6 space-y-3">
              {(
                [
                  ['allowed', allowed, setAllowed, 'I am allowed to register this school'],
                  ['terms', terms, setTerms, 'I agree to the terms and privacy policy'],
                ] as const
              ).map(([name, checked, setChecked, label]) => (
                <div key={name}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      className="h-5 w-5 shrink-0 accent-[rgb(var(--main))]"
                      checked={checked}
                      aria-invalid={errors[name] ? true : undefined}
                      onChange={(event) => {
                        setChecked(event.target.checked)
                        setErrors((current) => ({ ...current, [name]: undefined }))
                      }}
                    />
                    {label}
                  </label>
                  {errors[name] && <p className="text-sm text-error">{errors[name]}</p>}
                </div>
              ))}
              <p className="text-sm text-main/60">
                Read the{' '}
                <a href={links.terms} target="_blank" rel="noreferrer" className={textLink}>
                  terms
                </a>{' '}
                and the{' '}
                <a href={links.privacy} target="_blank" rel="noreferrer" className={textLink}>
                  privacy policy
                </a>
                .
              </p>
            </div>
            {/* Hidden from people. Only bots fill it in. BACKEND MUST CHECK it. */}
            <div aria-hidden="true" className="absolute -left-[9999px]">
              <label htmlFor="company-fax">Leave this empty</label>
              <input id="company-fax" name="company-fax" tabIndex={-1} autoComplete="off" value={botField} onChange={(event) => setBotField(event.target.value)} />
            </div>
          </>
        )}

        {failure && (
          <div role="alert" className="mt-6 rounded-2xl border border-error p-4">
            <p className="leading-6">
              {failure.message}
              {failure.retryAt ? ` Try again after ${clock(failure.retryAt)}${failure.retryAt - Date.now() > 3_600_000 ? ' tomorrow' : ''}.` : ''}
            </p>
            {failure.duplicate && (
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <a href={links.status} className={mainButton}>
                  Check my request
                </a>
                <a href={links.contact} className={plainButton}>
                  Contact us
                </a>
                <button type="button" disabled={sending} onClick={report} className={plainButton}>
                  I am from this school and did not send it
                </button>
              </div>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {step > 0 ? (
            <button type="button" disabled={sending} onClick={() => go(step - 1)} className={plainButton}>
              Back
            </button>
          ) : (
            <span />
          )}
          <button type="submit" disabled={sending} className={mainButton}>
            {sending ? 'Sending...' : step < 3 ? 'Continue' : 'Send request'}
          </button>
        </div>
      </form>
        </>
      )}

      {/* PREVIEW ONLY: remove with the preview backend. */}
      <p className="mt-4 text-center text-sm text-main/60">
        Preview only: requests stay in this browser.{' '}
        <button
          type="button"
          onClick={() => {
            resetPreview()
            clearDraft()
            forgetMine()
            window.location.reload()
          }}
          className={textLink}
        >
          Clear the preview data
        </button>
      </p>
    </PageShell>
  )
}
