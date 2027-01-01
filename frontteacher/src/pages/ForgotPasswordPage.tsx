import { useState } from 'react'
import { requestCode, resetPassword } from '../api/teacherApi'
import { LoginFrame } from '../components/layout/LoginFrame'
import { Button, ButtonLink } from '../components/ui/Button'
import { TextField } from '../components/ui/Fields'
import { Link } from '../components/ui/Link'
import { Notice } from '../components/ui/Notice'
import { newPassword, phone, required } from '../lib/rules'
import { useForm } from '../lib/useForm'

type Step = 'phone' | 'code' | 'done'

const texts: Record<Step, string> = {
  phone: 'We will send a code to your phone by SMS.',
  code: 'If a teacher uses this number, a code was sent to it. It works for 10 minutes.',
  done: 'Demo only: no password was kept. Any password works for now.',
}

export function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('phone')
  const [demoSms, setDemoSms] = useState('')
  const phoneForm = useForm({ phone: '' }, { phone })
  const codeForm = useForm({ code: '', newPassword: '' }, { code: required('Enter the code from the SMS.'), newPassword })

  return (
    <LoginFrame title="Forgot password" text={texts[step]}>
      {step === 'phone' && (
        <form
          noValidate
          className="space-y-5"
          onSubmit={(event) =>
            phoneForm.submit(event, async (values) => {
              const code = await requestCode(values.phone)
              setDemoSms(code && `Zema Learn: your code is ${code}. Do not share it.`)
              setStep('code')
            })
          }
        >
          <TextField form={phoneForm} name="phone" label="Phone number" type="tel" autoComplete="username" />
          <Problem text={phoneForm.problem} />
          <Button type="submit" look="main" busy={phoneForm.busy} className="w-full">
            Send code
          </Button>
        </form>
      )}

      {step === 'code' && (
        <form
          noValidate
          className="space-y-5"
          onSubmit={(event) =>
            codeForm.submit(event, async (values) => {
              await resetPassword(values.code)
              setStep('done')
            })
          }
        >
          {/* DEMO ONLY: SMS is simulated, so the message is shown here. */}
          {demoSms && <Notice role="status">Demo only, the SMS says: “{demoSms}”</Notice>}
          <TextField form={codeForm} name="code" label="Code" autoComplete="one-time-code" />
          <TextField form={codeForm} name="newPassword" label="New password" type="password" autoComplete="new-password" hint="At least 8 characters." />
          <Problem text={codeForm.problem} />
          <Button type="submit" look="main" busy={codeForm.busy} className="w-full">
            Save password
          </Button>
          <Button onClick={() => setStep('phone')} className="w-full">
            Use another number or a new code
          </Button>
        </form>
      )}

      {step === 'done' ? (
        <ButtonLink to="/" look="main">
          Log in
        </ButtonLink>
      ) : (
        <div className="mt-3 text-center">
          <Link to="/" className="inline-flex min-h-11 items-center text-soft underline underline-offset-4 hover:text-main">
            Back to log in
          </Link>
        </div>
      )}
    </LoginFrame>
  )
}

function Problem({ text }: { text: string }) {
  if (!text) return null
  return (
    <Notice tone="stopped" role="alert">
      {text}
    </Notice>
  )
}
