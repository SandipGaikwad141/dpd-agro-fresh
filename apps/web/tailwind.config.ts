import type { Config } from "tailwindcss";
import { colors, spacing } from "@dpd/design-tokens";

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
        gold: colors.gold,
        "warm-white": colors.warmWhite,
        neutral: colors.neutral,
      },
      spacing: Object.fromEntries(
        Object.entries(spacing).map(([key, value]) => [key, `${value}px`])
      ),
    },
  },
  plugins: [],
};

export default config;