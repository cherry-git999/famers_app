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
          50: '#F5F1E8',
          100: '#E8F3DC',
          500: '#2D5016',
          600: '#1F3A0F',
          700: '#152A0A',
        },
        secondary: {
          100: '#D4E5C7',
          500: '#8B7355',
          600: '#6B5A44',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}