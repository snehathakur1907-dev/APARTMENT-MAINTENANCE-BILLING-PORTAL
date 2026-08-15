/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          bgDark: '#0a0a0f',
          surfaceDark: '#12121a',
          primaryDark: '#7c6af7',
          secondaryDark: '#4fc3f7',
          textDark: '#f0f0ff',
          mutedDark: '#9a9ab0',
          bgLight: '#f0f0ff',
          surfaceLight: '#ffffff',
          primaryLight: '#6c5ce7',
          secondaryLight: '#0288d1',
          textLight: '#0d0d1a',
          mutedLight: '#5c5c7a',
          success: '#16a34a',
          warning: '#d97706',
          danger: '#dc2626',
          successDark: '#4ade80',
          warningDark: '#facc15',
          dangerDark: '#f87171',
        },
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.4)',
      },
      backdropBlur: {
        glass: '16px',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        float: 'float 18s ease-in-out infinite',
        drift: 'drift 24s linear infinite',
        pulseSlow: 'pulseSlow 12s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%': { transform: 'translate3d(18px, -20px, 0) scale(1.08)' },
        },
        drift: {
          '0%': { transform: 'translateX(-8%) translateY(0%)' },
          '50%': { transform: 'translateX(8%) translateY(4%)' },
          '100%': { transform: 'translateX(-8%) translateY(0%)' },
        },
        pulseSlow: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '0.9' },
        },
      },
    },
  },
  plugins: [],
};
