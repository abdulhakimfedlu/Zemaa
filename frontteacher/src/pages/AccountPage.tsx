import { useState } from 'react'
import { saveQuietHours } from '../api/chatApi'
import { changePassword, getMe, logOut } from '../api/teacherApi'
import { Button, ButtonLink } from '../components/ui/Button'
import { TextField } from '../components/ui/Fields'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { field } from '../components/ui/styles'
import { showLogin } from '../data/demo'
import { newPassword, required } from '../lib/rules'
import { useAction } from '../lib/useAction'
import { useData } from '../lib/useData'
import { useForm } from '../lib/useForm'
import type { QuietHours } from '../types'

export function AccountPage() {
  const result = useData(getMe)

  return (
    <>
      <PageHeader title="My account" />
      <Loaded result={result} label="your account">
        {(me) => (
          <div className="grid items-start gap-3 sm:gap-5 lg:grid-cols-2">
            <Panel title="Your details" className="rise">
              <dl className="divide-y divide-line">
                {[
                  ['Name', me.name],
                  ['Phone', me.phone],
                  ['Staff number', me.staffNumber],
                  ['School', me.school],
                ].map(([label, value]) => (
                  <div key={label} className="flex flex-wrap justify-between gap-x-6 py-3 first:pt-0">
                    <dt className="text-faint">{label}</dt>
                    <dd className="min-w-0 break-words font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="border-t border-line pt-4 text-sm leading-6 text-faint">You log in with this phone number. Only your school can change it.</p>
            </Panel>
            <QuietPanel saved={me.quietHours} />
            <PasswordPanel />
            {/* DEMO ONLY: delete with the preview page. */}
            <Panel title="Demo preview" className="rise rise-3">
              <p className="mb-4 leading-6 text-soft">Demo only: see what a student or parent receives.</p>
              <ButtonLink to="/preview">Open Demo preview</ButtonLink>
            </Panel>
          </div>
        )}
      </Loaded>
      {showLogin && (
        <div className="mt-6 lg:hidden">
          <Button onClick={logOut} className="w-full">
            Log out
          </Button>
        </div>
      )}
    </>
  )
}

function QuietPanel({ saved }: { saved: QuietHours }) {
  const [hours, setHours] = useState(saved)
  const [done, setDone] = useState(false)
  const { busy, problem, run } = useAction()

  function change(value: Partial<QuietHours>) {
    setHours({ ...hours, ...value })
    setDone(false)
  }

  return (
    <Panel title="Quiet hours" className="rise rise-1">
      <form
        className="space-y-5"
        onSubmit={async (event) => {
          event.preventDefault()
          setDone(await run(() => saveQuietHours(hours)))
        }}
      >
        <p className="leading-6 text-soft">Messages from parents still arrive in Chat, but you get no notification in these hours.</p>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
          <input type="checkbox" checked={hours.on} onChange={(event) => change({ on: event.target.checked })} className="h-5 w-5 accent-[rgb(var(--main))]" />
          Use quiet hours
        </label>
        <div className="grid grid-cols-2 gap-3">
          {(['from', 'to'] as const).map((name) => (
            <div key={name}>
              <label htmlFor={`quiet-${name}`} className="mb-2 block font-medium">
                {name === 'from' ? 'From' : 'To'}
              </label>
              <input id={`quiet-${name}`} type="time" disabled={!hours.on} value={hours[name]} onChange={(event) => change({ [name]: event.target.value })} className={`${field()} disabled:opacity-50`} />
            </div>
          ))}
        </div>
        {problem && (
          <Notice tone="stopped" role="alert">
            {problem}
          </Notice>
        )}
        {done && <Notice role="status">Your quiet hours were saved.</Notice>}
        <Button type="submit" look="main" busy={busy}>
          Save quiet hours
        </Button>
      </form>
    </Panel>
  )
}

function PasswordPanel() {
  const form = useForm({ password: '', newPassword: '' }, { password: required('Enter your password now.'), newPassword })
  const [saved, setSaved] = useState(false)

  return (
    <Panel title="Change password" className="rise rise-2">
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) => {
          setSaved(false)
          void form.submit(event, async () => {
            await changePassword()
            form.reset()
            setSaved(true)
          })
        }}
      >
        <TextField form={form} name="password" label="Password now" type="password" autoComplete="current-password" />
        <TextField form={form} name="newPassword" label="New password" type="password" autoComplete="new-password" hint="At least 8 characters." />
        {form.problem && (
          <Notice tone="stopped" role="alert">
            {form.problem}
          </Notice>
        )}
        {/* PREVIEW: no password is kept in the browser. */}
        {saved && <Notice role="status">Demo only: the form works, but no password is kept yet.</Notice>}
        <Button type="submit" look="main" busy={form.busy}>
          Change password
        </Button>
      </form>
    </Panel>
  )
}
