/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Tight Variable"', 'system-ui', 'sans-serif'],
      },
      // The only place colors are defined. All but the three statuses come from the home page.
      colors: {
        ink: '#030303',
        panel: '#0c0c0c',
        raised: '#111111',
        overlay: 'rgb(0 0 0 / 0.8)',
        main: '#ffffff',
        soft: 'rgb(255 255 255 / 0.7)',
        faint: 'rgb(255 255 255 / 0.6)',
        line: 'rgb(255 255 255 / 0.1)',
        'line-strong': 'rgb(255 255 255 / 0.2)',
        tint: 'rgb(255 255 255 / 0.05)',
        'tint-strong': 'rgb(255 255 255 / 0.1)',
        accent: '#ffffff',
        'accent-hover': 'rgb(255 255 255 / 0.85)',
        'on-accent': '#000000',
        active: '#86c9a0',
        pending: '#e2b765',
        stopped: '#f0938a',
      },
    },
  },
  plugins: [],
}
