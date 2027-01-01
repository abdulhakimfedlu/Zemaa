import type { Config } from 'tailwindcss'

// The values are in src/index.css, once for black and once for white.
const color = (name: string) => `rgb(var(--${name}) / <alpha-value>)`
const faded = (name: string, alpha: number | string) => `rgb(var(--${name}) / ${alpha})`

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Tight Variable"', 'system-ui', 'sans-serif'],
      },
      // Same names as the other dashboards. Colors other than grey are for status only.
      colors: {
        ink: color('ink'),
        panel: color('panel'),
        raised: color('raised'),
        overlay: 'rgb(0 0 0 / 0.7)',
        main: color('main'),
        soft: faded('main', 'var(--soft)'),
        faint: faded('main', 'var(--faint)'),
        line: faded('main', 'var(--line)'),
        'line-strong': faded('main', 'var(--line-strong)'),
        tint: faded('main', 0.05),
        'tint-strong': faded('main', 0.1),
        accent: color('main'),
        'accent-hover': faded('main', 0.85),
        'on-accent': color('contrast'),
        active: color('active'),
        pending: color('pending'),
        stopped: color('stopped'),
      },
    },
  },
  plugins: [],
} satisfies Config
