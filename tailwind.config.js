/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        kca: {
          navy:  '#0A1628',
          gold:  '#C9992A',
          light: '#F8F9FA',
        },
      },
    },
  },
  plugins: [],
  "@tailwindcss/postcss": {},
    autoprefixer: {},
  }

