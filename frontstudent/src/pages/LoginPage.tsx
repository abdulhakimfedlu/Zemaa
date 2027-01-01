import { useState } from 'react'
import { logIn } from '../api/studentApi'
import { PlainFrame } from '../components/layout/PlainFrame'
import { Button } from '../components/ui/Button'
import { TextField } from '../components/ui/Fields'
import { Notice } from '../components/ui/Notice'
import { sampleLogin } from '../data/link'
import { required } from '../lib/rules'
import { useForm } from '../lib/useForm'

/** There is no sign up: a school gives each student a login card. */
export function LoginPage({ note }: { note: string }) {
  const form = useForm({ username: '', password: '' }, { username: required('Write your username.'), password: required('Write your password.') })
  const [forgot, setForgot] = useState(false)

  return (
    <PlainFrame title="Log in" text="Use the login card from your school.">
      <form noValidate className="space-y-5" onSubmit={(event) => form.submit(event, ({ username, password }) => logIn(username, password))}>
        {note && !form.problem && <Notice role="status">{note}</Notice>}
        <TextField form={form} name="username" label="Username" autoComplete="username" />
        <TextField form={form} name="password" label="Password" autoComplete="current-password" password />
        {form.problem && (
          <Notice tone="stopped" role="alert">
            {form.problem}
          </Notice>
        )}
        <Button type="submit" look="main" busy={form.busy} className="w-full">
          Log in
        </Button>
      </form>
      <div className="mt-3 text-center">
        <button type="button" aria-expanded={forgot} onClick={() => setForgot(!forgot)} className="min-h-12 px-3 text-soft underline underline-offset-4 hover:text-main">
          Forgot password?
        </button>
      </div>
      <div role="status">{forgot && <Notice>Ask your school for a new login card.</Notice>}</div>
      {/* DEMO ONLY: remove with the sample data. */}
      <p className="mt-5 border-t border-line pt-4 text-sm leading-6 text-faint">
        Demo only: the first time, use {sampleLogin.username} and {sampleLogin.password}. Other students are hs0002 to hs0040.
      </p>
    </PlainFrame>
  )
}
