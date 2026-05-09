/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#00d4aa',
        'primary-dark': '#00b894',
        dark: '#1a1a2e',
        'dark-light': '#2a2a4a',
      }
    },
  },
  plugins: [],
}
