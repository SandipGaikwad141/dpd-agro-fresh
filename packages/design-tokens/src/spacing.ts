export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
} as const;

export const radii = {
  card: "1rem", // rounded-2xl
  image: "0.75rem", // rounded-xl
  hero: "1.5rem", // rounded-3xl
  pill: "9999px",
} as const;

export const shadows = {
  card: "0 1px 2px 0 rgba(20, 61, 36, 0.04)",
  cardHover: "0 12px 28px rgba(20, 61, 36, 0.10)",
} as const;
