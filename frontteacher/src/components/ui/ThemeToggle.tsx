import { useState } from 'react'
import { flushSync } from 'react-dom'
import { changeTheme, currentTheme } from '../../lib/theme'
import { Icon } from './Icon'

export function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme)
  const next = theme === 'black' ? 'white' : 'black'

  return (
    <button
      type="button"
      aria-label={`Change to the ${next} theme`}
      onClick={(event) => changeTheme(next, event.currentTarget, () => flushSync(() => setTheme(next)))}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line-strong hover:bg-tint-strong"
    >
      <Icon name={theme === 'black' ? 'sun' : 'moon'} />
    </button>
  )
}
