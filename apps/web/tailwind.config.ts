import type { Config } from "tailwindcss";
import { colors, shadows } from "@dpd/design-tokens";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: colors.forest,
        leaf: colors.leaf,
        lime: colors.lime,
        cream: colors.cream,
        "warm-white": colors.warmWhite,
        terracotta: colors.terracotta,
        ink: colors.ink,
        muted: colors.muted,
        hairline: colors.hairline,
        gold: colors.gold,
        neutral: colors.neutral,
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Fraunces", "Georgia", "serif"],
      },
      boxShadow: {
        card: shadows.card,
        "card-hover": shadows.cardHover,
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
