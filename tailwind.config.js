/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sand: { DEFAULT: '#F4E4BC', dark: '#E6D3A3' },
        'amber-oasis': '#D97706',
        'key-gold': '#FCD34D',
        'sky-day': '#FBBF24',
        'sky-sunset': '#F59E0B',
        'storm-mid': '#92400E',
        'storm-deep': '#451A03',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        ui: ['Inter', 'sans-serif'],
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'orbit': 'orbit 3s linear infinite',
        'key-float': 'keyFloat 1s ease-out forwards',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.6', filter: 'brightness(1)' },
          '50%': { opacity: '1', filter: 'brightness(1.4)' },
        },
        orbit: {
          from: { transform: 'rotate(0deg) translateX(48px) rotate(0deg)' },
          to: { transform: 'rotate(360deg) translateX(48px) rotate(-360deg)' },
        },
        keyFloat: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '60%': { transform: 'translateY(-8px)', opacity: '1' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
