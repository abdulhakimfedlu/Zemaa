import { useState, type FormEvent, type InputHTMLAttributes, type RefObject } from 'react'
import { sendSchoolRequest } from '../../api/schoolRequest'
import { registerSchool } from '../../data/sections'
import { Icon } from '../ui/Icon'

const maxFileSize = 5 * 1024 * 1024
const fileTypes = ['application/pdf', 'image/jpeg', 'image/png']

type FieldName = 'schoolName' | 'city' | 'phone' | 'email' | 'studentCount' | 'personName' | 'personPosition' | 'license'
type Errors = Partial<Record<FieldName, string>>

const fields: ({ name: FieldName; label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>)[] = [
  { name: 'schoolName', label: 'School name', autoComplete: 'organization' },
  { name: 'city', label: 'City', autoComplete: 'address-level2' },
  { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', hint: 'We will answer at this address.' },
  { name: 'studentCount', label: 'Number of students', inputMode: 'numeric' },
  { name: 'personName', label: 'Your full name', autoComplete: 'name' },
  { name: 'personPosition', label: 'Your position', autoComplete: 'organization-title', hint: 'For example, school director.' },
  { name: 'license', label: 'School license', type: 'file', accept: '.pdf,.jpg,.jpeg,.png', hint: 'PDF, JPG or PNG, up to 5 MB.' },
]

function findErrors(form: FormData): Errors {
  const text = (name: FieldName) => String(form.get(name) ?? '').trim()
  const errors: Errors = {}
  const file = form.get('license') as File

  if (!text('schoolName')) errors.schoolName = 'Enter the school name.'
  if (!text('city')) errors.city = 'Enter the city.'
  const digits = text('phone').replace(/\D/g, '').length
  if (!/^\+?[\d\s()-]+$/.test(text('phone')) || digits < 9 || digits > 15) errors.phone = 'Enter a phone number with 9 to 15 digits.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text('email'))) errors.email = 'Enter a full email address, such as name@school.com.'
  if (!/^[1-9]\d{0,5}$/.test(text('studentCount'))) errors.studentCount = 'Enter a whole number, such as 400.'
  if (!text('personName')) errors.personName = 'Enter your full name.'
  if (!text('personPosition')) errors.personPosition = 'Enter your position at the school.'
  if (!file?.size) errors.license = 'Choose the license document.'
  else if (!fileTypes.includes(file.type)) errors.license = 'Choose a PDF, JPG or PNG file.'
  else if (file.size > maxFileSize) errors.license = 'This file is too large. Choose one up to 5 MB.'
  return errors
}

/** Stays on the page while closed, so closing it by mistake loses nothing. */
export function RegisterSchoolDialog({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  const [errors, setErrors] = useState<Errors>({})
  const [state, setState] = useState<'writing' | 'sending' | 'failed' | 'sent'>('writing')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'sending') return
    const element = event.currentTarget
    const form = new FormData(element)
    const found = findErrors(form)
    setErrors(found)
    const firstWrong = fields.find((field) => found[field.name])
    if (firstWrong) {
      element.querySelector<HTMLInputElement>(`[name=${firstWrong.name}]`)?.focus()
      return
    }

    const text = (name: FieldName) => String(form.get(name)).trim()
    setState('sending')
    try {
      await sendSchoolRequest({
        schoolName: text('schoolName'),
        city: text('city'),
        phone: text('phone'),
        email: text('email'),
        studentCount: Number(text('studentCount')),
        personName: text('personName'),
        personPosition: text('personPosition'),
        license: form.get('license') as File,
      })
      setState('sent')
    } catch {
      setState('failed')
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="register-school-title"
      className="m-auto max-h-[90dvh] w-[min(720px,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-3xl border border-main/20 bg-raised p-6 text-main backdrop:bg-black/80 sm:p-10"
    >
      <div className="flex items-start justify-between gap-4">
        <h3 id="register-school-title" className="text-3xl font-medium leading-tight tracking-[-0.03em]">
          {registerSchool.title}
        </h3>
        <button
          type="button"
          aria-label="Close form"
          onClick={() => dialog.current?.close()}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-main/20 hover:bg-main/10"
        >
          <Icon name="close" className="h-5 w-5" />
        </button>
      </div>

      <div role="status">{state === 'sent' && <p className="mt-6 text-lg leading-8">{registerSchool.sent}</p>}</div>

      {state !== 'sent' && (
        <form noValidate onSubmit={submit}>
          <p className="mt-3 leading-6 text-main/70">{registerSchool.formText}</p>
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            {fields.map(({ name, label, hint, ...input }) => {
              const note = errors[name] ?? hint
              return (
                <div key={name}>
                  <label htmlFor={`register-${name}`} className="mb-2 block font-medium">
                    {label}
                  </label>
                  <input
                    {...input}
                    id={`register-${name}`}
                    name={name}
                    aria-invalid={errors[name] ? true : undefined}
                    aria-describedby={note ? `register-${name}-note` : undefined}
                    onChange={() => setErrors((current) => ({ ...current, [name]: undefined }))}
                    className={`min-h-12 w-full rounded-xl border bg-main/[0.05] px-4 py-2.5 text-base file:mr-3 file:rounded-full file:border-0 file:bg-main/15 file:px-3 file:py-1 file:text-main ${
                      errors[name] ? 'border-error' : 'border-main/20'
                    }`}
                  />
                  {note && (
                    <p id={`register-${name}-note`} className={`mt-1.5 text-sm ${errors[name] ? 'text-error' : 'text-main/60'}`}>
                      {note}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
          {state === 'failed' && (
            <p role="alert" className="mt-5 text-error">
              Your request was not sent. Check your connection and try again.
            </p>
          )}
          <button
            type="submit"
            aria-disabled={state === 'sending'}
            className="mt-8 h-12 w-full rounded-full bg-main px-8 font-medium text-contrast transition-colors hover:bg-main/85 sm:w-auto"
          >
            {state === 'sending' ? 'Sending...' : 'Send request'}
          </button>
        </form>
      )}
    </dialog>
  )
}
