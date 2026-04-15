/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  important: '#root',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6C63FF',
          light: '#8E7CFF',
          dark: '#4B44D6',
        },
        bg: {
          light: '#F5F6FA',
          card: '#FFFFFF',
        },
        text: {
          primary: '#2D2D2D',
          secondary: '#7A7A7A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px rgba(0,0,0,0.08)',
        soft: '0 4px 15px rgba(108,99,255,0.15)',
      },
      borderRadius: {
        xl2: '20px',
      },
    },
  },
  plugins: [],
}
