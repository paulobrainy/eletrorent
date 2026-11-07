/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "Segoe UI", "sans-serif"],
      },
      colors: {
        ink: "#101B24",
        limebrand: "#B1F36B",
        forest: "#172719",
        mist: "#C6D0D8",
        canvas: "#F3F6F8",
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 27, 36, 0.04), 0 10px 30px rgba(16, 27, 36, 0.04)",
      },
    },
  },
  plugins: [],
};
