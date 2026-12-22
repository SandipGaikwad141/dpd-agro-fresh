# DPD Agro Enterprises — Design System

Fresh-produce editorial B2B wholesale storefront for DPD Agro Enterprises (`apps/web`).
Locked stack: Next.js 15 App Router · React 18.3.1 · TypeScript strict · Tailwind CSS 3.4 · Supabase · `lucide-react` · `react-leaflet` 4.2.1.

## 1. Visual Direction

Bright, product-forward, editorial fresh-produce aesthetic: warm cream surfaces, deep forest-green brand bands, generous whitespace, rounded tactile cards, crisp serif display headlines paired with clean sans-serif UI text, and subtle CSS motion.

## 2. Color Tokens (`@dpd/design-tokens`)

| Token | Hex | Usage |
| --- | --- | --- |
| `forest-900` | `#143D24` | Primary dark brand color, footer, announcement bar |
| `forest-800` | `#1B4729` | Bulk quote CTA band, dark surface elevation |
| `forest-600` | `#2F6B3A` | Primary buttons, active borders, map zone circles |
| `forest-50` | `#F2F7F3` | Soft tinted badges, selected states |
| `leaf-500` | `#6FAF3E` | Freshness icons, secondary accents |
| `lime` | `#C5E86C` | High-contrast badges & highlights on dark forest surfaces |
| `cream` (`warm-white`) | `#FDFBF7` | Global page background |
| `terracotta` | `#E07A3F` | Price, MOQ promo & urgent accent |
| `ink` | `#1C1917` | Primary body & heading text |
| `muted` | `#78716C` | Secondary copy, captions, labels |
| `hairline` (`neutral-200`) | `#E7E5E4` | 1px card borders & section dividers |

## 3. Typography (`next/font/google`)

- **Display (`font-display`)**: **Fraunces** (serif, optical sizing, editorial character) — `h1`, `h2`, section & product titles.
  - `h1`: `clamp(2.75rem, 6vw, 4.5rem)`, tight tracking, leading `1.04`.
  - `h2`: `2rem` (`32px`), leading `1.15`.
- **Body (`font-sans`)**: **Inter** — UI chrome, specs, descriptions, buttons, forms.
  - Body: `1rem` (`16px`).
  - Micro / Eyebrow: `0.75rem` (`12px`), `uppercase`, `tracking-wider`, semibold.

## 4. Shape, Border & Depth

- **Cards**: `rounded-2xl`, `bg-white`, `border border-hairline` (`1px solid #E7E5E4`).
- **Product images**: `rounded-xl` inside soft neutral gradient tile (`object-contain` on grid cards).
- **Hero visual**: `rounded-3xl` with floating status card.
- **Buttons**: `rounded-full` (pills / primary CTAs) or `rounded-xl` (form actions / card bars).
- **Elevation**: `shadow-sm` default; hover `shadow-[0_12px_28px_rgba(20,61,36,0.10)]` (`shadow-card-hover`).

## 5. Motion

- Card hover: `-translate-y-1` + `shadow-card-hover`, `200ms`.
- Product image hover: `scale-105`, `500ms`.
- CTA arrow hover: subtle diagonal slide (`translate-x-0.5 -translate-y-0.5`).
- Section reveal: CSS-only `.animate-fade-up` (`@keyframes fadeUp`).
- Accessibility: `@media (prefers-reduced-motion: reduce)` disables non-essential animations and transitions.

## 6. Layout & Grid

- Container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`.
- Section spacing: `py-16` / `py-24`.
- Small catalogue rule (3 active products: Button, Oyster, Dry Mushroom):
  - Hide 0-count categories everywhere (nav pills, homepage tiles, catalogue sidebar).
  - Use balanced 3-column desktop grids on the homepage so there are no awkward empty slots.
  - Derive display-only pack-size chips (`100 kg`, `250 kg`, `500 kg`) from `min_order_quantity` without creating extra DB rows.
  - Never invent products, prices, certifications, testimonials, or fake statistics.

## 7. Core Flows (Preserved)

- Email/password auth (`/auth/login`, `/auth/register`) with redirect support.
- Leaflet v4 free-click map location picker (`/location`) with 6 serviceable cities (`Mumbai`, `Pune`, `Kolhapur`, `Nashik`, `Surat`, `Vadodara`) and Nominatim reverse geocoding.
- Location-based pricing via `product_location_prices` keyed by parent city (`delivery_zone_id`).
- MOQ enforcement (default `100 kg`).
- Checkout with Cash on Delivery (`COD`) and Bank Transfer (`NEFT / IMPS`) only — **no UPI / QR**.
- WhatsApp order handoff (`wa.me`) using `business_settings.whatsapp_number`.
- Wishlist (`localStorage`), global Navbar search (`/products?search=…`), 7-language switcher (`en`, `hi`, `mr`, `ta`, `te`, `gu`, `kn`), hidden admin access (`Ctrl+Shift+A` and copyright click).
