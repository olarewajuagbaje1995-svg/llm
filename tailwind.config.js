
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],

  theme: {
    extend: {
      // ==========================================
      // IDPPAG BRAND COLOURS
      // ==========================================
      colors: {
        // Official brand palette
        // Navy: #101D35 | Gold: #C6A34A | Background: #F7F8FA

        navy: {
          900: '#101D35',
          800: '#263750',
          700: '#334155',
        },

        gold: {
          50: '#fbf9f1',
          100: '#f7efd9',
          200: '#eadfb0',
          300: '#e2cf8f',
          400: '#d6bd6e',
          500: '#c6a34a',
          600: '#9e822e',
          700: '#7a621a',
        },

        // Backwards compatibility
        warm: {
          50: '#fbf9f1',
          100: '#f7efd9',
          200: '#eadfb0',
          300: '#e2cf8f',
          400: '#d6bd6e',
          500: '#c6a34a',
          600: '#9e822e',
          700: '#7a621a',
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

        background: {
          DEFAULT: '#F7F8FA',
        },

        // Semantic colours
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

      // ==========================================
      // SPACING SYSTEM
      // ==========================================
      // Tailwind spacing unit: 1 = 0.25rem = 4px
      // Fractional values provide finer layout control.

      spacing: {
        '0': '0',

        '0.5': '0.125rem',  // 2px
        '1': '0.25rem',     // 4px
        '1.5': '0.375rem',  // 6px
        '2': '0.5rem',      // 8px
        '2.5': '0.625rem',  // 10px
        '3': '0.75rem',     // 12px
        '3.5': '0.875rem',  // 14px
        '4': '1rem',        // 16px
        '4.5': '1.125rem',  // 18px
        '5': '1.25rem',     // 20px
        '5.5': '1.375rem',  // 22px
        '6': '1.5rem',      // 24px
        '7': '1.75rem',     // 28px
        '8': '2rem',        // 32px
        '9': '2.25rem',     // 36px
        '10': '2.5rem',     // 40px
        '11': '2.75rem',    // 44px
        '12': '3rem',       // 48px
        '13': '3.25rem',    // 52px
        '14': '3.5rem',     // 56px
        '15': '3.75rem',    // 60px
        '16': '4rem',       // 64px
        '20': '5rem',       // 80px
        '24': '6rem',       // 96px
      },

      // ==========================================
      // BORDER COLOURS
      // ==========================================
      borderColor: {
        DEFAULT: '#e2e8f0',
        light: '#f1f5f9',
        dark: '#cbd5e1',
      },

      // ==========================================
      // TYPOGRAPHY
      // ==========================================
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

      // ==========================================
      // BORDER RADIUS
      // ==========================================
      borderRadius: {
        sm: '0.375rem',
        DEFAULT: '0.5rem',
        md: '0.75rem',
        lg: '1rem',
        xl: '1.25rem',
        full: '9999px',
      },

      // ==========================================
      // SHADOWS
      // ==========================================
      boxShadow: {
        sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',

        DEFAULT:
          '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',

        md:
          '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',

        lg:
          '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
      },

      // ==========================================
      // ANIMATIONS
      // ==========================================
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },

      keyframes: {
        fadeIn: {
          '0%': {
            opacity: '0',
          },
          '100%': {
            opacity: '1',
          },
        },

        slideUp: {
          '0%': {
            opacity: '0',
            transform: 'translateY(8px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
      },
    },
  },

  plugins: [],
}
