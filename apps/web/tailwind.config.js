/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif']
      },
      colors: {
        terracotta: '#B4502A',
        terracottaDark: '#9A4221',
        terracottaSoft: '#FBF2EE',
        ink: '#1F2A36',
        amberBrand: '#E8A33D',
        paper: '#F7F5F0',
        night: '#14171C',
        textMain: '#1F2328',
        stone: '#D9D4C7',
        muted: '#6B6F76'
      }
    }
  },
  plugins: []
};
