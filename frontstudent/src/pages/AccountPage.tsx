import { useState } from 'react'
import { flushSync } from 'react-dom'
import { changePassword, logOut } from '../api/studentApi'
import { Button } from '../components/ui/Button'
import { TextField } from '../components/ui/Fields'
import { Icon } from '../components/ui/Icon'
import { Notice } from '../components/ui/Notice'
import { PageHeader } from '../components/ui/PageHeader'
import { Panel } from '../components/ui/Panel'
import { showLogin } from '../data/link'
import { newPassword, required, samePassword } from '../lib/rules'
import { changeTheme, currentTheme, type Theme } from '../lib/theme'
import { useForm } from '../lib/useForm'
import type { Me } from '../types'

export function AccountPage({ me }: { me: Me }) {
  return (
    <>
      <PageHeader title="My account" />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel title="About you" className="rise">
          <dl className="divide-y divide-line">
            {[
              ['Name', me.name],
              ['Student number', me.studentNumber],
              ['Class', me.className || 'No class'],
              ['School', me.school],
              ['Username', me.username],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-x-6 py-3 first:pt-0">
                <dt className="text-faint">{label}</dt>
                <dd className="min-w-0 break-words font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-line pt-4 leading-7 text-soft">If this is wrong, tell your school.</p>
        </Panel>
        <ThemePanel />
        {showLogin && (
          <>
            <PasswordPanel />
            <Button onClick={() => logOut()} className="w-full sm:w-auto lg:justify-self-start">
              <Icon name="logout" />
              Log out
            </Button>
          </>
        )}
      </div>
    </>
  )
}

const themes: { value: Theme; label: string; icon: 'moon' | 'sun' }[] = [
  { value: 'black', label: 'Dark', icon: 'moon' },
  { value: 'white', label: 'Light', icon: 'sun' },
]

function ThemePanel() {
  const [theme, setTheme] = useState(currentTheme)

  return (
    <Panel title="Colors" className="rise rise-1">
      <div role="group" aria-label="Colors" className="grid grid-cols-2 gap-3">
        {themes.map(({ value, label, icon }) => (
          <button
            key={value}
            type="button"
            aria-pressed={theme === value}
            onClick={(event) => value !== theme && changeTheme(value, event.currentTarget, () => flushSync(() => setTheme(value)))}
            className={`flex min-h-14 items-center justify-center gap-3 rounded-xl border ${theme === value ? 'border-accent bg-tint-strong font-medium' : 'border-line-strong text-soft hover:bg-tint'}`}
          >
            <Icon name={icon} />
            {label}
          </button>
        ))}
      </div>
    </Panel>
  )
}

function PasswordPanel() {
  const form = useForm({ password: '', newPassword: '', again: '' }, { password: required('Write the password you have now.'), newPassword, again: samePassword })
  const [saved, setSaved] = useState(false)

  return (
    <Panel title="Change password" className="rise rise-2">
      <form
        noValidate
        className="space-y-5"
        onSubmit={(event) => {
          setSaved(false)
          void form.submit(event, async (values) => {
            await changePassword(values.password, values.newPassword)
            form.reset()
            setSaved(true)
          })
        }}
      >
        <TextField form={form} name="password" label="Password now" autoComplete="current-password" password />
        <TextField form={form} name="newPassword" label="New password" autoComplete="new-password" hint="At least 8 letters or numbers." password />
        <TextField form={form} name="again" label="New password again" autoComplete="new-password" password />
        {form.problem && (
          <Notice tone="stopped" role="alert">
            {form.problem}
          </Notice>
        )}
        {saved && <Notice role="status">Your password is changed.</Notice>}
        <Button type="submit" look="main" busy={form.busy} className="w-full sm:w-auto">
          Change password
        </Button>
      </form>
    </Panel>
  )
}
