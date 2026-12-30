import { useState, type FormEvent } from 'react'
import { TextField } from '../components/form/Fields'
import { box, mainButton, textLink } from '../components/form/styles'
import { PageShell } from '../components/layout/PageShell'
import { links } from '../data/register'

/* NOT CONNECTED YET: nothing typed here is checked, sent or saved. The backend must do the log in. */
export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    setMessage(email.trim() && password ? 'Log in is not ready yet.' : 'Enter your email and password.')
  }

  return (
    <PageShell title="Log in">
      <div className="mx-auto max-w-[440px]">
        <h1 className="text-[clamp(2rem,6vw,3rem)] font-medium tracking-[-0.03em]">Log in</h1>
        <form noValidate onSubmit={submit} className={`${box} mt-6 space-y-5`}>
          <TextField id="email" label="Email" type="email" autoComplete="username" value={email} onChange={setEmail} />
          <TextField id="password" label="Password" type="password" autoComplete="current-password" value={password} onChange={setPassword} />
          <p role="alert" className="empty:hidden">
            {message}
          </p>
          <button type="submit" className={`${mainButton} w-full`}>
            Log in
          </button>
        </form>
        <p className="mt-6 text-center">
          Waiting for approval?{' '}
          <a href={links.status} className={textLink}>
            Check your request.
          </a>
        </p>
      </div>
    </PageShell>
  )
}
