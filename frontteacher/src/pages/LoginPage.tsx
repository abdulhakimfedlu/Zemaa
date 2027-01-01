import { logIn } from '../api/teacherApi'
import { LoginFrame } from '../components/layout/LoginFrame'
import { Button } from '../components/ui/Button'
import { TextField } from '../components/ui/Fields'
import { Link } from '../components/ui/Link'
import { Notice } from '../components/ui/Notice'
import { sampleTeacher } from '../data/demo'
import { phone, required } from '../lib/rules'
import { useForm } from '../lib/useForm'

/** There is no sign up: a school invites its teachers. */
export function LoginPage() {
  const form = useForm({ phone: '', password: '' }, { phone, password: required('Enter your password.') })

  return (
    <LoginFrame title="Log in" text="For teachers.">
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) =>
          form.submit(event, async (values) => {
            await logIn(values.phone, values.password)
          })
        }
      >
        <TextField form={form} name="phone" label="Phone number" type="tel" autoComplete="username" />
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
      <div className="mt-3 text-center">
        <Link to="/forgot-password" className="inline-flex min-h-11 items-center text-soft underline underline-offset-4 hover:text-main">
          Forgot password?
        </Link>
      </div>
      {/* DEMO ONLY: remove with the sample data. */}
      <p className="mt-4 border-t border-line pt-4 text-sm leading-6 text-faint">Demo only: log in with {sampleTeacher.phone} and any password.</p>
    </LoginFrame>
  )
}
