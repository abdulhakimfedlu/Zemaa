import type { ButtonHTMLAttributes } from 'react'
import { Link } from './Link'

type Look = 'main' | 'plain' | 'danger'

const base =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-2 text-center font-medium tracking-tight transition-colors disabled:cursor-not-allowed disabled:opacity-40'

const looks: Record<Look, string> = {
  main: 'bg-accent text-on-accent hover:bg-accent-hover',
  plain: 'border border-line-strong hover:bg-tint-strong',
  danger: 'border border-stopped text-stopped hover:bg-stopped/10',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { look?: Look; busy?: boolean }

export function Button({ look = 'plain', busy = false, className = '', children, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      aria-disabled={busy || undefined}
      onClick={busy ? (event) => event.preventDefault() : rest.onClick}
      className={`${base} ${looks[look]} ${busy ? 'cursor-wait opacity-60' : ''} ${className}`}
    >
      {busy ? 'Please wait...' : children}
    </button>
  )
}

export function ButtonLink({ to, look = 'plain', children }: { to: string; look?: Look; children: string }) {
  return (
    <Link to={to} className={`${base} ${looks[look]}`}>
      {children}
    </Link>
  )
}

/** Opens the phone app. On a computer the number can still be read. */
export function CallButton({ phone }: { phone: string }) {
  return (
    <a href={`tel:${phone.replaceAll(' ', '')}`} className={`${base} ${looks.plain} flex-col gap-0 py-2`}>
      Call the school
      <span className="text-sm font-normal text-soft">{phone}</span>
    </a>
  )
}
