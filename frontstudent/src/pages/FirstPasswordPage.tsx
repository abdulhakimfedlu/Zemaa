import { logOut, saveFirstPassword } from '../api/studentApi'
import { PlainFrame } from '../components/layout/PlainFrame'
import { Button } from '../components/ui/Button'
import { TextField } from '../components/ui/Fields'
import { Notice } from '../components/ui/Notice'
import { newPassword, samePassword } from '../lib/rules'
import { useForm } from '../lib/useForm'

/** Comes before everything else while the password is still the one on the login card. */
export function FirstPasswordPage() {
  const form = useForm({ newPassword: '', again: '' }, { newPassword, again: samePassword })

  return (
    <PlainFrame title="Choose your password" text="The password on your card was only for the first time. Choose one that only you know.">
      <form noValidate className="space-y-5" onSubmit={(event) => form.submit(event, (values) => saveFirstPassword(values.newPassword))}>
        <TextField form={form} name="newPassword" label="New password" autoComplete="new-password" hint="At least 8 letters or numbers." password />
        <TextField form={form} name="again" label="New password again" autoComplete="new-password" password />
        {form.problem && (
          <Notice tone="stopped" role="alert">
            {form.problem}
          </Notice>
        )}
        <Button type="submit" look="main" busy={form.busy} className="w-full">
          Save password
        </Button>
        <Button onClick={() => logOut()} className="w-full">
          Log out
        </Button>
      </form>
    </PlainFrame>
  )
}
