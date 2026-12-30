import type { InputHTMLAttributes } from 'react'
import type { FormState } from '../../lib/useForm'

type TextFieldProps<T extends Record<string, string>> = {
  form: FormState<T>
  name: keyof T & string
  label: string
  type?: InputHTMLAttributes<HTMLInputElement>['type']
  autoComplete?: string
}

export function TextField<T extends Record<string, string>>({ form, name, label, type = 'text', autoComplete = 'off' }: TextFieldProps<T>) {
  const error = form.errors[name]

  return (
    <div>
      <label htmlFor={name} className="mb-2 block font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={form.values[name]}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-note` : undefined}
        onChange={(event) => form.change(name, event.target.value)}
        className={`min-h-11 w-full rounded-xl border bg-tint px-4 py-2.5 text-base text-main ${error ? 'border-stopped' : 'border-line-strong'}`}
      />
      {error && (
        <p id={`${name}-note`} className="mt-1.5 text-sm text-stopped">
          {error}
        </p>
      )}
    </div>
  )
}
