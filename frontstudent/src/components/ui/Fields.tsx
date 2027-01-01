import { useState } from 'react'
import type { FormState } from '../../lib/useForm'

type TextFieldProps<T extends Record<string, string>> = {
  form: FormState<T>
  name: keyof T & string
  label: string
  autoComplete?: string
  hint?: string
  password?: boolean
}

export function TextField<T extends Record<string, string>>({ form, name, label, autoComplete = 'off', hint, password = false }: TextFieldProps<T>) {
  const [shown, setShown] = useState(false)
  const error = form.errors[name]

  return (
    <div>
      <label htmlFor={name} className="mb-2 block font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={password && !shown ? 'password' : 'text'}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          value={form.values[name]}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${name}-note` : undefined}
          onChange={(event) => form.change(name, event.target.value)}
          className={`min-h-[52px] w-full rounded-xl border bg-tint px-4 text-base text-main ${password ? 'pr-20' : ''} ${error ? 'border-stopped' : 'border-line-strong'}`}
        />
        {password && (
          <button
            type="button"
            aria-pressed={shown}
            aria-label={`Show ${label.toLowerCase()}`}
            onClick={() => setShown(!shown)}
            className="absolute inset-y-0 right-0 min-w-16 rounded-r-xl px-4 text-sm text-soft underline underline-offset-4 -outline-offset-2 hover:text-main"
          >
            {shown ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {(error || hint) && (
        <p id={`${name}-note`} className={`mt-1.5 text-sm ${error ? 'text-stopped' : 'text-faint'}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}
