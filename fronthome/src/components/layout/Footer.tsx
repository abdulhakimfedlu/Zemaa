import { links } from '../../data/register'
import { navItems } from '../../data/home'
import { footerText } from '../../data/sections'
import { Logo } from '../ui/Logo'

export function Footer() {
  return (
    <footer className="border-t border-main/10">
      <div className="mx-auto flex max-w-[1186px] flex-col items-center gap-6 px-5 py-10 text-center sm:px-8">
        <Logo />
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6">
          {navItems.map((item) => (
            <a key={item.label} href={`/${item.href}`} className="py-2 text-main/70 hover:text-main">
              {item.label}
            </a>
          ))}
        </nav>
        <a href={links.status} className="py-2 text-sm text-main/60 underline underline-offset-4 hover:text-main">
          Check my request
        </a>
        <p className="text-sm leading-6 text-main/60">{footerText}</p>
      </div>
    </footer>
  )
}
