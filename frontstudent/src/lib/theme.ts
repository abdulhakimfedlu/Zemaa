export type Theme = 'black' | 'white'

const storageKey = 'zema-theme'
const root = document.documentElement

/** index.html sets this before the page is drawn. */
export const currentTheme = (): Theme => (root.dataset.theme === 'white' ? 'white' : 'black')

let latest: ViewTransition | undefined

/**
 * Changes the page colors, starting as a circle from the middle of `button`.
 * `apply` must update the screen before it returns, because the browser takes a picture of it.
 */
export function changeTheme(theme: Theme, button: HTMLElement, apply: () => void) {
  const update = () => {
    root.dataset.theme = theme
    apply()
  }

  try {
    localStorage.setItem(storageKey, theme)
  } catch {
    // Storage can be blocked. The theme then lasts until the page is closed.
  }

  const wantsLessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || wantsLessMotion) {
    update()
    return
  }

  const box = button.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  // Far enough to reach the corner that is furthest away.
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  root.style.setProperty('--reveal-x', `${x}px`)
  root.style.setProperty('--reveal-y', `${y}px`)
  root.style.setProperty('--reveal-radius', `${radius}px`)
  root.classList.add('theme-changing')

  const transition = document.startViewTransition(update)
  latest = transition
  // A quick second click skips the first animation, which is not a problem.
  transition.ready.catch(() => {})
  void transition.finished.finally(() => {
    if (latest === transition) root.classList.remove('theme-changing')
  })
}
