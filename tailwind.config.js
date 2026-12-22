/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#070b14",
        panel: "#0d1422",
        line: "#1d2a3d",
        brand: "#0ea5e9",
        cyan: "#06b6d4",
        gold: "#f59e0b",
      },
      boxShadow: {
        glow: "0 0 42px rgba(14, 165, 233, 0.12)",
      },
    },
  },
  plugins: [],
};
