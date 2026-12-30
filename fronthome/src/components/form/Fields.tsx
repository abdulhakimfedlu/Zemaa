import type { InputHTMLAttributes, ReactNode } from 'react'
import { input } from './styles'

type FrameProps = { id: string; label: string; error?: string; hint?: string; children: ReactNode }

export function FieldFrame({ id, label, error, hint, children }: FrameProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">
        {label}
      </label>
      {children}
      {(error ?? hint) && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? 'text-error' : 'text-main/60'}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}

type TextProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
  id: string
  label: string
  value: string
  error?: string
  hint?: string
  onChange: (value: string) => void
}

export function TextField({ id, label, error, hint, onChange, ...rest }: TextProps) {
  return (
    <FieldFrame id={id} label={label} error={error} hint={hint}>
      <input
        {...rest}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={input(error)}
      />
    </FieldFrame>
  )
}

type SelectProps = { id: string; label: string; value: string; options: string[]; error?: string; onChange: (value: string) => void }

export function SelectField({ id, label, value, options, error, onChange }: SelectProps) {
  return (
    <FieldFrame id={id} label={label} error={error}>
      <select
        id={id}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-note` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={input(error)}
      >
        <option value="" className="bg-raised">
          Choose one
        </option>
        {options.map((option) => (
          <option key={option} className="bg-raised">
            {option}
          </option>
        ))}
      </select>
    </FieldFrame>
  )
}
