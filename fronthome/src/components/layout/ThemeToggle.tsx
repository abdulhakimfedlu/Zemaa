import { useState } from 'react'
import { flushSync } from 'react-dom'
import { changeTheme, currentTheme } from '../../lib/theme'
import { Icon } from '../ui/Icon'

export function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme)
  const next = theme === 'black' ? 'white' : 'black'

  return (
    <button
      type="button"
      aria-label={`Change to ${next} colors`}
      onClick={(event) => changeTheme(next, event.currentTarget, () => flushSync(() => setTheme(next)))}
      className="grid h-11 w-11 place-items-center rounded-full border border-main/15 transition-colors hover:bg-main/10"
    >
      <Icon name={next === 'white' ? 'sun' : 'moon'} className="h-5 w-5" />
    </button>
  )
}
