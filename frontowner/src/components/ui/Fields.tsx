import type { InputHTMLAttributes, ReactNode } from 'react'
import type { FormState } from '../../lib/useForm'

const box = 'min-h-11 w-full rounded-xl border bg-tint px-4 py-2.5 text-base text-main'
const boxColor = (error?: string) => (error ? 'border-stopped' : 'border-line-strong')

type FieldProps<T extends Record<string, string>> = { form: FormState<T>; name: keyof T & string; label: string }

type FrameProps = { name: string; label: string; hint?: string; error?: string; children: ReactNode }

function FieldFrame({ name, label, hint, error, children }: FrameProps) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block font-medium">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${name}-note`} className="mt-1.5 text-sm text-faint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-note`} className="mt-1.5 text-sm text-stopped">
          {error}
        </p>
      )}
    </div>
  )
}

/** The attributes every field shares, including its link to the message below it. */
function shared<T extends Record<string, string>>(form: FormState<T>, name: keyof T & string, hint?: string) {
  const error = form.errors[name]
  return {
    id: name,
    name,
    value: form.values[name],
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || hint ? `${name}-note` : undefined,
    className: `${box} ${boxColor(error)}`,
  }
}

type TextFieldProps<T extends Record<string, string>> = FieldProps<T> & {
  hint?: string
  type?: InputHTMLAttributes<HTMLInputElement>['type']
  autoComplete?: string
}

export function TextField<T extends Record<string, string>>({ form, name, label, hint, type = 'text', autoComplete = 'off' }: TextFieldProps<T>) {
  return (
    <FieldFrame name={name} label={label} hint={hint} error={form.errors[name]}>
      <input
        {...shared(form, name, hint)}
        type={type}
        autoComplete={autoComplete}
        onChange={(event) => form.change(name, event.target.value)}
      />
    </FieldFrame>
  )
}

export function TextAreaField<T extends Record<string, string>>({ form, name, label, hint }: FieldProps<T> & { hint?: string }) {
  return (
    <FieldFrame name={name} label={label} hint={hint} error={form.errors[name]}>
      <textarea {...shared(form, name, hint)} rows={4} onChange={(event) => form.change(name, event.target.value)} />
    </FieldFrame>
  )
}

type Option = string | { value: string; label: string }

export function SelectField<T extends Record<string, string>>({ form, name, label, options }: FieldProps<T> & { options: readonly Option[] }) {
  return (
    <FieldFrame name={name} label={label} error={form.errors[name]}>
      <select {...shared(form, name)} onChange={(event) => form.change(name, event.target.value)}>
        <option value="" className="bg-raised">
          Choose one
        </option>
        {options.map((option) => {
          const { value, label: text } = typeof option === 'string' ? { value: option, label: option } : option
          return (
            <option key={value} value={value} className="bg-raised">
              {text}
            </option>
          )
        })}
      </select>
    </FieldFrame>
  )
}

/* ---------- Search and filters above a list ---------- */

export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="mb-5 grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
}

type FilterProps = { label: string; value: string; onChange: (value: string) => void }

export function FilterInput({ label, value, onChange }: FilterProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-soft">{label}</span>
      <input type="search" value={value} onChange={(event) => onChange(event.target.value)} className={`h-12 ${box} ${boxColor()}`} />
    </label>
  )
}

type FilterSelectProps = FilterProps & { all: string; options: { value: string; label: string }[] }

export function FilterSelect({ label, value, onChange, all, options }: FilterSelectProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-soft">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className={`h-12 ${box} ${boxColor()}`}>
        <option value="" className="bg-raised">
          {all}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-raised">
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
