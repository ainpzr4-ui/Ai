/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "#05060A",
        surface: "#0B0E17",
        border: "var(--border)",
        aurora: "#7C3AED",
        mint: "#10B981",
        text: "var(--foreground)",
        foreground: "var(--foreground)",
        muted: "var(--muted-foreground)",
        "muted-foreground": "var(--muted-foreground)",
        ink: "#05060A",
        panel: "#0B0E17",
        brand: "#7C3AED",
        cyan: "#EC4899",
        gold: "#F59E0B",
      },
      boxShadow: {
        glow: "0 0 42px rgba(124,58,237,.16)",
      },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        "aurora-shift": { "0%,100%": { backgroundPosition: "0% 50%" }, "50%": { backgroundPosition: "100% 50%" } },
        "fade-up": { from: { opacity: "0", transform: "translateY(12px)" }, to: { opacity: "1", transform: "translateY(0)" } },
      },
      animation: { shimmer:"shimmer 1.5s infinite", float:"float 6s ease-in-out infinite", "aurora-shift":"aurora-shift 8s ease infinite", "fade-up":"fade-up .5s ease-out" },
    },
  },
  plugins: [],
};
