/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: "class", // <-- Add this line
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        forest: {
          50: "#F2F7F2", 100: "#DCEBDC", 500: "#2F6B3A", 600: "#24552D", 700: "#1A3D21", 900: "#0F2414",
        },
        leaf: {
          50: "#F3F9EC", 100: "#E2F0D0", 500: "#6FAF3E", 600: "#5A8F32",
        },
        gold: { 400: "#C9A84C", 500: "#B8933D" },
        "warm-white": "#FDFBF7",
        neutral: {
          50: "#FAFAF9", 100: "#F5F5F4", 200: "#E7E5E4", 400: "#A8A29E", 600: "#57534E", 800: "#292524", 900: "#1C1917",
        },
      },
    },
  },
  plugins: [],
};