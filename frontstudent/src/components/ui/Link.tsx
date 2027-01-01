import type { AnchorHTMLAttributes } from 'react'

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string }

/** Link to another page of the student area. */
export function Link({ to, ...rest }: LinkProps) {
  return <a href={`#${to}`} {...rest} />
}
