/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: { 300: '#aab0aa', 400: '#7e857f', 500: '#626a63', 600: '#4d554e', 700: '#374039', 800: '#252c27', 900: '#171a18' },
        sage: { 50: '#f4f7f2', 100: '#e5ede2', 200: '#d1dfcc', 300: '#b8cdb2', 400: '#a3b99d', 500: '#8fae87', 600: '#70916b', 700: '#587650', 800: '#45603f' },
      },
      fontFamily: { display: ['Playfair Display', 'Georgia', 'serif'], sans: ['DM Sans', 'sans-serif'] },
    },
  },
  plugins: [],
};
