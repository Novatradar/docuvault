/** @type {import("tailwindcss").Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        vault: {
          50: "#f0fdf9",
          100: "#ccfbf1",
          200: "#99f6e4",
          300: "#5eead4",
          400: "#2dd4bf",
          500: "#14b8a6",
          600: "#0d9488",
          700: "#0f766e",
          800: "#115e59",
          900: "#134e4a",
          950: "#042f2e",
        },
        navy: {
          800: "#0f172a",
          850: "#0b1324",
          900: "#020617",
          950: "#01040f",
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        signature: ["Caveat", "Dancing Script", "cursive"],
      }
    },
  },
  plugins: [],
};
