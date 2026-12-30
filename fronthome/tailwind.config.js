// The values are in src/index.css, once for black and once for white.
const color = (name) => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Only the hero uses this one
        display: ['"Bricolage Grotesque Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Inter Tight Variable"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: color('ink'),
        main: color('main'),
        contrast: color('contrast'),
        panel: color('panel'),
        raised: color('raised'),
        chip: color('chip'),
        'card-top': color('card-top'),
        'card-end': color('card-end'),
        error: color('error'),
      },
    },
  },
  plugins: [],
}
