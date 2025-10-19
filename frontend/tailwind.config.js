/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#f5f8ff",
          100: "#e8efff",
          200: "#cfe0ff",
          300: "#a8c4ff",
          400: "#7aa2ff",
          500: "#4c7fff",     // primario
          600: "#2b5ff0",
          700: "#1e47c2",
          800: "#1b3b98",
          900: "#1a357b"
        }
      }
    }
  },
  plugins: [],
};
