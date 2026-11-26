/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Every brand colour is a CSS variable ("r g b") so the in-page design editor can change it live.
        paper: 'rgb(var(--c-paper) / <alpha-value>)',
        highlight: 'rgb(var(--c-highlight) / <alpha-value>)',
        cream: 'rgb(var(--c-cream) / <alpha-value>)',
        beige: 'rgb(var(--c-beige) / <alpha-value>)',
        cocoa: 'rgb(var(--c-cocoa) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        terracotta: 'rgb(var(--c-terracotta) / <alpha-value>)',
        sage: 'rgb(var(--c-sage) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['var(--font-display)'],
        sans: ['var(--font-body)'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(58,41,34,.04), 0 8px 24px -12px rgba(58,41,34,.18)',
        lift: '0 2px 4px rgba(58,41,34,.04), 0 24px 48px -20px rgba(58,41,34,.28)',
      },
      letterSpacing: { label: '.18em' },
      borderRadius: {
        card: 'var(--radius)',
        '3xl': 'calc(var(--radius) * .86)',
        '2xl': 'calc(var(--radius) * .57)',
        xl: 'calc(var(--radius) * .43)',
      },
    },
  },
  plugins: [],
}
