import { useState } from 'react'
import { requestPasswordReset } from '../api/ownerApi'
import { LoginFrame } from '../components/layout/LoginFrame'
import { Button } from '../components/ui/Button'
import { TextField } from '../components/ui/Fields'
import { Link } from '../components/ui/Link'
import { Notice } from '../components/ui/Notice'
import { email } from '../lib/rules'
import { useForm } from '../lib/useForm'

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const form = useForm({ email: '' }, { email })

  return (
    <LoginFrame title="Forgot password" text="Enter your email to get a link for choosing a new password.">
      {sent ? (
        <Notice role="status">
          If the owner account uses this email, a link will be sent to it. Preview: no email is sent yet.
        </Notice>
      ) : (
        <form
          noValidate
          className="space-y-5"
          onSubmit={(event) =>
            form.submit(event, async (values) => {
              await requestPasswordReset(values.email)
              setSent(true)
            })
          }
        >
          <TextField form={form} name="email" label="Email" type="email" autoComplete="username" />
          {form.problem && (
            <Notice tone="stopped" role="alert">
              {form.problem}
            </Notice>
          )}
          <Button type="submit" look="main" busy={form.busy} className="w-full">
            Send link
          </Button>
        </form>
      )}
      <Link to="/" className="mt-3 flex min-h-11 items-center justify-center text-soft underline underline-offset-4 hover:text-main">
        Back to log in
      </Link>
    </LoginFrame>
  )
}
