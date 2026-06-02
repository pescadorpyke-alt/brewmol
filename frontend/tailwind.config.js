/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Neutral charcoal surface scale (warm-neutral, NOT amber-tinted)
        surface: {
          0:  '#0c0c0e',   // app background
          1:  '#131316',   // base panels
          2:  '#1a1a1f',   // raised cards
          3:  '#23232a',   // hover / inputs
          line: '#2a2a31',  // hairline borders
        },
        // Contained accent — used sparingly
        accent: {
          DEFAULT: '#f59e0b',
          soft:    '#fbbf24',
          dim:     '#b45309',
          deep:    '#78350f',
        },
        // Legacy brew tokens (kept for backward compatibility)
        brew: {
          amber: '#d97706',
          gold:  '#f59e0b',
          dark:  '#1c1008',
          malt:  '#78350f',
          hop:   '#365314',
          foam:  '#fef3c7',
        },
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.03em',
      },
      boxShadow: {
        // Subtle elevation — no neon
        'panel':    '0 1px 2px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.02)',
        'raised':   '0 4px 16px -4px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.03)',
        'accent':   '0 2px 12px -2px rgba(245,158,11,0.18)',
      },
    },
  },
  plugins: [],
}
