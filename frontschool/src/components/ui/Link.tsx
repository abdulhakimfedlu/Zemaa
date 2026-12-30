import type { AnchorHTMLAttributes } from 'react'

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string }

/** Link to another page of the school dashboard. */
export function Link({ to, ...rest }: LinkProps) {
  return <a href={`#${to}`} {...rest} />
}

/** Link inside a table or a sentence. */
export function TextLink({ className = '', ...rest }: LinkProps) {
  return (
    <Link className={`font-medium underline decoration-line-strong underline-offset-4 hover:decoration-accent ${className}`} {...rest} />
  )
}
