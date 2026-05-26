/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',

  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        primary: "#2563eb",
        secondary: "#06b6d4",
        darkBg: "#0f172a",
        lightBg: "#f8fafc",
      }
    },
  },

  plugins: [],
}