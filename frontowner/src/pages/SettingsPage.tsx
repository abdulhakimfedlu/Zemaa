import { changePassword, getProfile, updateProfile } from '../api/ownerApi'
import { Button } from '../components/ui/Button'
import { ActivityHistory } from '../components/settings/ActivityHistory'
import { PlanSettings } from '../components/settings/PlanSettings'
import { TextField } from '../components/ui/Fields'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { Loaded } from '../components/ui/States'
import { email, required } from '../lib/rules'
import { showToast } from '../lib/toast'
import { useData } from '../lib/useData'
import { useForm } from '../lib/useForm'
import type { Profile } from '../types'

function ProfileForm({ profile }: { profile: Profile }) {
  const form = useForm({ name: profile.name, email: profile.email }, { name: required('Enter your name.'), email })

  return (
    <Panel title="My details">
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) =>
          form.submit(event, async (values) => {
            await updateProfile(values)
            showToast('Details saved')
          })
        }
      >
        <TextField form={form} name="name" label="Name" autoComplete="name" />
        <TextField form={form} name="email" label="Email" type="email" autoComplete="email" />
        {form.problem && (
          <Notice tone="stopped" role="alert">
            {form.problem}
          </Notice>
        )}
        <Button type="submit" look="main" busy={form.busy}>
          Save details
        </Button>
      </form>
    </Panel>
  )
}

function PasswordForm() {
  const form = useForm(
    { currentPassword: '', newPassword: '', repeatPassword: '' },
    {
      currentPassword: required('Enter your current password.'),
      newPassword: (value) => (value.length >= 10 ? undefined : 'Use at least 10 characters.'),
      repeatPassword: (value, values) => {
        if (!value) return 'Repeat the new password.'
        return value === values.newPassword ? undefined : 'The two new passwords are not the same.'
      },
    },
  )

  return (
    <Panel title="Change password">
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) =>
          form.submit(event, async (values) => {
            await changePassword(values.currentPassword, values.newPassword)
            form.reset()
            showToast('Password changed')
          })
        }
      >
        <TextField form={form} name="currentPassword" label="Current password" type="password" autoComplete="current-password" />
        <TextField form={form} name="newPassword" label="New password" type="password" autoComplete="new-password" hint="At least 10 characters." />
        <TextField form={form} name="repeatPassword" label="Repeat new password" type="password" autoComplete="new-password" />
        {form.problem && (
          <Notice tone="stopped" role="alert">
            {form.problem}
          </Notice>
        )}
        <Button type="submit" busy={form.busy}>
          Change password
        </Button>
      </form>
    </Panel>
  )
}

export function SettingsPage() {
  const result = useData(getProfile)

  return (
    <>
      <PageHeader title="Settings" text="Your account, the plans, and what was changed." />
      <div className="mb-5 space-y-5">
        <PlanSettings />
      </div>
      <Loaded result={result} label="your settings">
        {(profile) => (
          <div className="grid items-start gap-5 xl:grid-cols-2">
            <ProfileForm profile={profile} />
            <PasswordForm />
          </div>
        )}
      </Loaded>
      <div className="mt-5">
        <ActivityHistory />
      </div>
    </>
  )
}
