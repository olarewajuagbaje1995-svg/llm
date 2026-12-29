/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // IDPPAG temporary design palette — PENDING official brand sign-off
        // Foundation: deep navy/slate
        navy: {
          900: '#0f172a',
          800: '#1e293b',
          700: '#334155',
        },
        slate: {
          900: '#020617',
          800: '#0f172a',
          700: '#334155',
          600: '#475569',
          500: '#64748b',
          400: '#94a3b8',
          300: '#cbd5e1',
          200: '#e2e8f0',
          100: '#f1f5f9',
          50: '#f8fafc',
        },
        // Restrained warm accent
        warm: {
          50: '#fbfaf6',
          100: '#f7f1e3',
          200: '#f0e3c4',
          300: '#e6cf8f',
          400: '#d9b85c',
          500: '#c9a227', // primary accent
          600: '#a08220',
          700: '#7a621a',
        },
        // Semantic
        success: '#15803d',
        successLight: '#ecfdf5',
        successDark: '#166534',
        warning: '#b45309',
        warningLight: '#fffbeb',
        warningDark: '#92400e',
        error: '#dc2626',
        errorLight: '#fef2f2',
        errorDark: '#991b1b',
        info: '#0ea5e9',
        infoLight: '#eff6ff',
        infoDark: '#0369a1',
      },
      border: {
        DEFAULT: '#e2e8f0',
        light: '#f1f5f9',
        dark: '#cbd5e1',
      },
    },
    spacing: {
      0: '0',
      1: '0.25rem',
      2: '0.5rem',
      3: '0.75rem',
      4: '1rem',
      5: '1.25rem',
      6: '1.5rem',
      8: '2rem',
      10: '2.5rem',
      12: '3rem',
      16: '4rem',
      20: '5rem',
      24: '6rem',
    },
    fontFamily: {
      sans: ['"Inter"', 'system-ui', 'sans-serif'],
      heading: ['"Inter"', 'system-ui', 'sans-serif'],
      mono: ['ui-monospace', 'monospace'],
    },
    fontSize: {
      xs: ['0.75rem', { lineHeight: '1rem' }],
      sm: ['0.875rem', { lineHeight: '1.25rem' }],
      base: ['1rem', { lineHeight: '1.5rem' }],
      lg: ['1.125rem', { lineHeight: '1.75rem' }],
      xl: ['1.25rem', { lineHeight: '1.75rem' }],
      '2xl': ['1.5rem', { lineHeight: '2rem' }],
      '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
      '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
    },
    borderRadius: {
      sm: '0.375rem',
      DEFAULT: '0.5rem',
      md: '0.75rem',
      lg: '1rem',
      xl: '1.25rem',
      full: '9999px',
    },
    boxShadow: {
      sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
      md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
      lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    },
    animation: {
      'fade-in': 'fadeIn 0.2s ease-out',
      'slide-up': 'slideUp 0.3s ease-out',
    },
    keyframes: {
      fadeIn: {
        '0%': { opacity: '0' },
        '100%': { opacity: '1' },
      },
      slideUp: {
        '0%': { opacity: '0', transform: 'translateY(8px)' },
        '100%': { opacity: '1', transform: 'translateY(0)' },
      },
    },
  },
  plugins: [],
}
