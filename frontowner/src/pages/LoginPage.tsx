import { logIn } from '../api/ownerApi'
import { Button } from '../components/ui/Button'
import { TextField } from '../components/ui/Fields'
import { Link } from '../components/ui/Link'
import { Notice } from '../components/ui/Notice'
import { LoginFrame } from '../components/layout/LoginFrame'
import { email, required } from '../lib/rules'
import { setLoggedIn } from '../lib/session'
import { useForm } from '../lib/useForm'

/*
 * NOT SECURE: PREVIEW ONLY. Any email and password opens the owner area.
 * The real check must happen in the backend. See logIn in src/api/ownerApi.ts.
 */
export function LoginPage() {
  const form = useForm({ email: '', password: '' }, { email, password: required('Enter your password.') })

  return (
    <LoginFrame title="Log in" text="This private area is for the platform owner.">
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) =>
          form.submit(event, async (values) => {
            await logIn(values.email, values.password)
            setLoggedIn(true)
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
      <Link to="/forgot-password" className="mt-3 flex min-h-11 items-center justify-center text-soft underline underline-offset-4 hover:text-main">
        Forgot password?
      </Link>
      <p className="mt-3 text-center text-sm text-faint">Preview: passwords are not checked yet.</p>
    </LoginFrame>
  )
}
