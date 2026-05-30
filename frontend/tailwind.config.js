/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brew: {
          amber: '#d97706',
          gold: '#f59e0b',
          dark: '#1c1008',
          malt: '#78350f',
          hop: '#365314',
          foam: '#fef3c7',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      }
    },
  },
  plugins: [],
}
