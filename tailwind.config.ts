/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pulse: {
          bg: '#1a2332',     // Dark navy background
          card: '#2c3e50',   // Card background
          green: '#00ff88',  // Positive change
          red: '#ff4757',    // Negative change
          blue: '#74b9ff',   // Accent / links
        },
        gray: {
          900: '#1a2332',
          800: '#2c3e50',
          700: '#34495e',
          600: '#4a5d6f',
          500: '#5f7384',
          400: '#74899a',
          300: '#899ea9',
          200: '#a3b7c5',
          100: '#b8c9d5',
          50: '#d0e0e9',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}