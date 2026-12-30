import { useState } from 'react'
import { brand, hero, navItems } from '../../data/home'
import { Icon } from '../ui/Icon'
import { Logo } from '../ui/Logo'
import { ThemeToggle } from './ThemeToggle'

export function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="nav-shell relative z-30 mx-auto flex max-w-[1440px] items-center justify-between px-5 pt-5 sm:px-8 xl:px-[74px]">
      <a href="#home" className="flex h-11 items-center" aria-label={`${brand} home`}>
        <Logo />
      </a>

      <nav
        aria-label="Main"
        className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex"
      >
        {navItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="flex items-center gap-2 text-base tracking-tight transition-colors hover:text-main/60"
          >
            {item.label}
            {item.hasMenu && <Icon name="chevron" />}
          </a>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        <a
          href={hero.cta.href}
          className="hidden h-11 w-[152px] items-center justify-center rounded-full bg-main font-medium tracking-tight text-contrast transition-colors hover:bg-main/85 lg:flex"
        >
          {hero.cta.label}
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
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 hover:bg-main/5"
            >
              {item.label}
            </a>
          ))}
          <a
            href={hero.cta.href}
            onClick={() => setOpen(false)}
            className="mt-2 rounded-full bg-main px-4 py-3 text-center font-medium text-contrast"
          >
            {hero.cta.label}
          </a>
        </nav>
      )}
    </header>
  )
}
