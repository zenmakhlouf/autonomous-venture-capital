/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#6366F1",
          light: "#A5B4FC",
          dark: "#4338CA",
        },
      },
      backgroundImage: {
        "hero-gradient":
          "linear-gradient(135deg, rgba(99,102,241,0.8), rgba(236,72,153,0.7))",
      },
      boxShadow: {
        soft: "0 20px 45px -15px rgba(99, 102, 241, 0.35)",
      },
    },
  },
  plugins: [],
};
