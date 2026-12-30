import { useState } from 'react'
import { logIn } from '../api/schoolApi'
import { LoginFrame } from '../components/layout/LoginFrame'
import { Button } from '../components/ui/Button'
import { TextField } from '../components/ui/Fields'
import { Link } from '../components/ui/Link'
import { Notice } from '../components/ui/Notice'
import { email, required } from '../lib/rules'
import { setSession } from '../lib/session'
import { useForm } from '../lib/useForm'

const home = import.meta.env.VITE_HOME_URL ?? 'http://localhost:5173'
const quietLink = 'inline-flex min-h-11 items-center justify-center text-soft underline underline-offset-4 hover:text-main'

/*
 * NOT SECURE: PREVIEW ONLY. Any email and password opens the dashboard.
 * The real check must happen in the backend. There is no sign up here:
 * a school gets its account after registering on the home page.
 */
export function LoginPage() {
  const form = useForm({ email: '', password: '' }, { email, password: required('Enter your password.') })
  const [firstDay, setFirstDay] = useState(false)

  return (
    <LoginFrame title="Log in" text="For school admins.">
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) =>
          form.submit(event, async (values) => {
            await logIn(values.email, values.password)
            setSession(firstDay ? 'new' : 'sample')
          })
        }
      >
        <TextField form={form} name="email" label="Email" type="email" autoComplete="username" />
        <TextField form={form} name="password" label="Password" type="password" autoComplete="current-password" />
        {form.problem && (
          <Notice tone="stopped" role="alert">
            {form.problem}
          </Notice>
        )}
        <Button type="submit" look="main" busy={form.busy} className="w-full">
          Log in
        </Button>
      </form>

      <div className="mt-3 flex flex-col items-center">
        <Link to="/forgot-password" className={quietLink}>
          Forgot password?
        </Link>
        <a href={`${home}/register-school`} className={quietLink}>
          Register your school
        </a>
      </div>

      {/* PREVIEW ONLY: remove with the sample data. */}
      <div className="mt-4 border-t border-line pt-4 text-sm text-faint">
        <p>Preview: passwords are not checked yet.</p>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={firstDay} onChange={(event) => setFirstDay(event.target.checked)} className="h-5 w-5 accent-current" />
          Show the first login of a new school
        </label>
      </div>
    </LoginFrame>
  )
}
