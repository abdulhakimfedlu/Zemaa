import { useState } from 'react'
import { links } from '../../data/register'
import { useMainAction } from '../../lib/myRequest'
import { brand, navItems } from '../../data/home'
import { Icon } from '../ui/Icon'
import { Logo } from '../ui/Logo'
import { ThemeToggle } from './ThemeToggle'

export function Navbar() {
  const [open, setOpen] = useState(false)
  const action = useMainAction()

  return (
    <header className="nav-shell relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 pt-5 sm:px-8 xl:px-[74px]">
      <a href="/#home" className="flex h-11 items-center" aria-label={`${brand} home`}>
        <Logo />
      </a>

      <nav
        aria-label="Main"
        className="hidden items-center gap-6 lg:flex xl:absolute xl:left-1/2 xl:-translate-x-1/2 xl:gap-8"
      >
        {navItems.map((item) => (
          <a
            key={item.label}
            href={`/${item.href}`}
            className="flex items-center gap-2 text-base tracking-tight transition-colors hover:text-main/60"
          >
            {item.label}
            {item.hasMenu && <Icon name="chevron" />}
          </a>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        <a href={links.login} className="hidden h-11 items-center px-2 font-medium tracking-tight hover:text-main/60 lg:flex">
          Log in
        </a>
        <a
          href={action.href}
          aria-label={action.label}
          className="hidden h-9 items-center justify-center whitespace-nowrap rounded-full bg-main px-4 text-sm font-medium tracking-tight text-contrast transition-colors hover:bg-main/85 lg:flex"
        >
          {action.short}
        </a>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
          className="grid h-11 w-11 place-items-center rounded-full border border-main/15 lg:hidden"
        >
          <Icon name={open ? 'close' : 'menu'} className="h-5 w-5" />
        </button>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="absolute inset-x-5 top-full mt-3 flex flex-col rounded-2xl border border-main/10 bg-panel p-3 sm:inset-x-8 lg:hidden"
        >
          <a href={action.href} aria-label={action.label} onClick={() => setOpen(false)} className="mb-2 self-center rounded-full bg-main px-5 py-2.5 text-center text-sm font-medium text-contrast">
            {action.short}
          </a>
          {navItems.map((item) => (
            <a key={item.label} href={`/${item.href}`} onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 hover:bg-main/5">
              {item.label}
            </a>
          ))}
          <a href={links.login} className="rounded-xl border-t border-main/10 px-4 py-3 hover:bg-main/5">
            Log in
          </a>
        </nav>
      )}
    </header>
  )
}
