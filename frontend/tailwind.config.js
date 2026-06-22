/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#ffd165', // Gold
          dark: '#eab308',
          light: '#ffdf9a',
        },
        surface: {
          DEFAULT: '#0b1326', // Dark Slate
          bright: '#31394d',
          container: '#171f33',
        },
        marble: '#c3c7cb',
        error: '#ffb4ab',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'industrial': '0.25rem', // 4px as per design
      }
    },
  },
  plugins: [],
}
