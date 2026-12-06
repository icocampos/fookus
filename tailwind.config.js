/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: {
          400: '#6EE7B7',
          700: '#047857',
        },
        ink: {
          50: '#F8FAFC',
          400: '#94A3B8',
          600: '#475569',
          900: '#0F172A',
        },
      },
      borderRadius: {
        '2xl': '20px',
        '3xl': '28px',
      },
    },
  },
  plugins: [],
}
