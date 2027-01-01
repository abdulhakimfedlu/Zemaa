import type { InputHTMLAttributes, ReactNode } from 'react'
import type { FormState } from '../../lib/useForm'
import { field } from './styles'

type FieldProps<T extends Record<string, string>> = {
  form: FormState<T>
  name: keyof T & string
  label: string
  hint?: string
}

type TextFieldProps<T extends Record<string, string>> = FieldProps<T> & Pick<InputHTMLAttributes<HTMLInputElement>, 'type' | 'autoComplete' | 'inputMode' | 'maxLength'>

export function TextField<T extends Record<string, string>>({ form, name, label, hint, type = 'text', autoComplete = 'off', ...rest }: TextFieldProps<T>) {
  const error = form.errors[name]
  return (
    <Labelled name={name} label={label} hint={hint} error={error}>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={form.values[name]}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${name}-note` : undefined}
        onChange={(event) => form.change(name, event.target.value)}
        className={field(error)}
        {...rest}
      />
    </Labelled>
  )
}

export function TextArea<T extends Record<string, string>>({ form, name, label, hint }: FieldProps<T>) {
  const error = form.errors[name]
  return (
    <Labelled name={name} label={label} hint={hint} error={error}>
      <textarea
        id={name}
        name={name}
        rows={4}
        maxLength={2000}
        value={form.values[name]}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${name}-note` : undefined}
        onChange={(event) => form.change(name, event.target.value)}
        className={field(error)}
      />
    </Labelled>
  )
}

function Labelled({ name, label, hint, error, children }: { name: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block font-medium">
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p id={`${name}-note`} className={`mt-1.5 text-sm ${error ? 'text-stopped' : 'text-faint'}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}

type SelectProps = { id: string; label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }

export function Select({ id, label, value, options, onChange }: SelectProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">
        {label}
      </label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className={`${field()} [&>option]:bg-raised`}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
