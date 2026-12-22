import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/products/ProductCard";
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  ChevronRight,
  MapPin,
  MessageCircle,
  PackageCheck,
  Scale,
  Sprout,
  Truck,
} from "lucide-react";

const HERO_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=85&w=1200";

const TRUST_ITEMS = [
  {
    icon: PackageCheck,
    title: "Wholesale Lots",
    desc: "Direct bulk supply for HORECA, caterers & distributors.",
  },
  {
    icon: Scale,
    title: "100 kg MOQ",
    desc: "Predictable wholesale minimums with flexible pack tiers.",
  },
  {
    icon: Banknote,
    title: "COD & Bank Transfer",
    desc: "Pay cash on delivery or via NEFT / IMPS bank transfer.",
  },
  {
    icon: MapPin,
    title: "6 Serviceable Cities",
    desc: "Mumbai, Pune, Kolhapur, Nashik, Surat & Vadodara.",
  },
] as const;

const WHY_ITEMS = [
  {
    icon: MapPin,
    title: "City-Zone Pricing",
    desc: "Rates reflect your selected parent city automatically—no hidden freight surprises at checkout.",
  },
  {
    icon: Sprout,
    title: "Graded Fresh Stock",
    desc: "Button, Oyster, and Dry Mushroom lots sorted for uniform size, freshness, and wholesale handling.",
  },
  {
    icon: Banknote,
    title: "Simple B2B Settlement",
    desc: "Choose Cash on Delivery or direct Bank Transfer—straightforward billing without friction.",
  },
  {
    icon: MessageCircle,
    title: "Direct WhatsApp Handoff",
    desc: "Every order generates a structured summary sent straight to our wholesale team for fast confirmation.",
  },
] as const;

export default async function HomePage() {
  const supabase = await createClient();

  const [categoriesRes, productsRes, bannersRes] = await Promise.all([
    supabase.from("categories").select("id, name, slug").order("name"),
    supabase
      .from("products")
      .select(
        `id, name, slug, packaging, min_order_quantity, unit, origin, image_url, category_id, categories ( name, slug )`
      )
      .eq("is_available", true)
      .order("created_at", { ascending: false })
      .limit(12),
    supabase
      .from("offers")
      .select("id, title, image_url, link_url")
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const rawCategories = categoriesRes.data || [];
  const products = productsRes.data || [];
  const banners = bannersRes.data || [];

  // Count active products per category and strictly hide 0-count categories
  const countByCategoryId: Record<string, number> = {};
  for (const product of products) {
    if (product.category_id) {
      countByCategoryId[product.category_id] =
        (countByCategoryId[product.category_id] || 0) + 1;
    }
  }

  const activeCategories = rawCategories
    .map((cat) => ({
      ...cat,
      product_count: countByCategoryId[cat.id] || 0,
    }))
    .filter((cat) => cat.product_count > 0);

  const heroProduct = products[0];
  const heroImage =
    heroProduct?.image_url || banners[0]?.image_url || HERO_FALLBACK_IMAGE;
  const heroImageAlt = heroProduct?.name || "Fresh wholesale mushrooms";

  return (
    <div className="bg-cream text-ink">
      {/* (a) Announcement Bar */}
      <div className="bg-forest-900 text-forest-50">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2.5 text-center text-xs font-medium tracking-wide sm:px-6 lg:px-8">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-lime shrink-0" aria-hidden="true" />
          <p>
            Wholesale B2B &middot; MOQ 100 kg &middot; COD &amp; Bank Transfer &middot; Delivery across 6 cities
          </p>
        </div>
      </div>

      {/* (b) Split Editorial Hero */}
      <section className="relative overflow-hidden border-b border-hairline/70">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-lime/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-leaf-100/60 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy */}
            <div className="lg:col-span-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-forest-200 bg-white/90 px-3.5 py-1.5 text-micro font-semibold text-forest-900 shadow-sm">
                <Sprout className="h-3.5 w-3.5 text-leaf-600" />
                <span>Direct Wholesale Produce</span>
              </div>

              <h1 className="mt-5 font-display font-semibold text-forest-900">
                Fresh mushrooms, delivered at{" "}
                <span className="italic text-forest-600">wholesale</span> scale.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Reliable B2B supply of Button, Oyster, and Dry Mushrooms for restaurants, hotels, caterers, and distributors across Maharashtra and Gujarat.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full bg-forest-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-900 group"
                >
                  <span>Browse Catalogue</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white px-6 py-3.5 text-sm font-semibold text-forest-900 shadow-sm transition hover:border-forest-600/50 hover:bg-forest-50 group"
                >
                  <span>Request Bulk Quote</span>
                  <ArrowUpRight className="h-4 w-4 text-forest-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>

              {/* 3 Stat Chips */}
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <div className="rounded-2xl border border-hairline bg-white/90 px-4 py-2.5 shadow-sm">
                  <span className="block font-display text-xl font-semibold leading-none text-forest-900">
                    6 cities
                  </span>
                  <span className="mt-1 block text-[11px] font-medium text-muted">
                    MH &amp; GJ hubs
                  </span>
                </div>
                <div className="rounded-2xl border border-hairline bg-white/90 px-4 py-2.5 shadow-sm">
                  <span className="block font-display text-xl font-semibold leading-none text-terracotta">
                    100 kg
                  </span>
                  <span className="mt-1 block text-[11px] font-medium text-muted">
                    Minimum order
                  </span>
                </div>
                <div className="rounded-2xl border border-hairline bg-white/90 px-4 py-2.5 shadow-sm">
                  <span className="block font-display text-xl font-semibold leading-none text-forest-900">
                    COD
                  </span>
                  <span className="mt-1 block text-[11px] font-medium text-muted">
                    &amp; Bank Transfer
                  </span>
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-6 animate-fade-up animation-delay-100">
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                <div className="relative aspect-[4/3] sm:aspect-[5/4] overflow-hidden rounded-3xl border border-hairline bg-gradient-to-br from-[#F4F1E8] via-[#EBE8DC] to-[#DCEADF] p-6 shadow-card-hover">
                  <Image
                    src={heroImage}
                    alt={heroImageAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain p-6 transition-transform duration-700 hover:scale-105"
                  />

                  {/* Subtle top-right category tag */}
                  <div className="absolute right-5 top-5 rounded-full bg-forest-900 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-lime shadow-sm">
                    Bulk Lots Ready
                  </div>
                </div>

                {/* Floating "Fresh Stock Daily" Card */}
                <div className="absolute -bottom-5 left-4 right-4 sm:right-auto sm:w-72 rounded-2xl border border-hairline bg-white/95 p-4 shadow-card-hover backdrop-blur-md">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-leaf-50 text-leaf-600 border border-leaf-100">
                      <Truck className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block h-2 w-2 rounded-full bg-leaf-500" aria-hidden="true" />
                        <p className="text-sm font-semibold text-forest-900">
                          Fresh Stock Daily
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-muted leading-snug">
                        {heroProduct?.name
                          ? `Featured: ${heroProduct.name} · MOQ ${heroProduct.min_order_quantity || 100} ${heroProduct.unit || "kg"}`
                          : "Graded wholesale lots · Ready for city dispatch"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* (c) 4-Item Trust Strip */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl border border-hairline bg-white p-5 shadow-sm transition hover:border-forest-200"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Offers / Banners (when available) */}
      {banners.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2">
            {banners.map((banner) => (
              <Link
                key={banner.id}
                href={banner.link_url || "/products"}
                className="group relative h-48 w-full shrink-0 snap-start overflow-hidden rounded-2xl border border-hairline bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover md:h-56 md:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)]"
              >
                <Image
                  src={banner.image_url}
                  alt={banner.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* (d) Category Tiles (only active categories with products) */}
      {activeCategories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-micro font-semibold text-leaf-600">
                Browse by Category
              </span>
              <h2 className="mt-1.5 font-display font-semibold text-forest-900">
                Shop Wholesale Produce
              </h2>
            </div>
            <Link
              href="/products"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-forest-600 transition hover:text-forest-900"
            >
              All Products <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {activeCategories.length === 1 ? (
            <Link
              href={`/products?category=${encodeURIComponent(activeCategories[0].slug)}`}
              className="group grid grid-cols-1 items-center gap-6 overflow-hidden rounded-3xl border border-hairline bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-forest-200 hover:shadow-card-hover md:grid-cols-12 md:p-8"
            >
              <div className="md:col-span-5">
                <span className="inline-flex items-center rounded-full bg-forest-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-forest-900 border border-forest-100">
                  {activeCategories[0].product_count} active{" "}
                  {activeCategories[0].product_count === 1 ? "line" : "lines"}
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-forest-900 sm:text-3xl">
                  {activeCategories[0].name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  Explore our active mushroom catalogue with bulk pack tiers of 100 kg, 250 kg, and 500 kg—priced dynamically for your selected city.
                </p>
                <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest-600 px-5 py-2.5 text-sm font-semibold text-white transition group-hover:bg-forest-900">
                  Explore {activeCategories[0].name}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>

              <div className="md:col-span-7 grid grid-cols-3 gap-3 sm:gap-4">
                {products.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="relative aspect-square overflow-hidden rounded-2xl border border-hairline/70 bg-gradient-to-br from-[#F7F5F0] to-[#EAE7DF] p-3"
                  >
                    <Image
                      src={item.image_url || HERO_FALLBACK_IMAGE}
                      alt={item.name}
                      fill
                      sizes="(max-width: 768px) 30vw, 200px"
                      className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            </Link>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {activeCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex items-center justify-between rounded-2xl border border-hairline bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-forest-200 hover:shadow-card-hover"
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      {cat.product_count} active{" "}
                      {cat.product_count === 1 ? "item" : "items"}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-forest-900 group-hover:text-forest-600 transition">
                      {cat.name}
                    </h3>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-50 text-forest-600 transition group-hover:bg-forest-600 group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* (e) Best Sellers Product Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div>
            <span className="text-micro font-semibold text-terracotta">
              Wholesale Catalogue
            </span>
            <h2 className="mt-1.5 font-display font-semibold text-forest-900">
              Best Sellers
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Select a product to view city-specific wholesale rates, pack tiers, and proceed with COD or Bank Transfer.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full border border-hairline bg-white px-4 py-2 text-xs font-semibold text-forest-900 shadow-sm transition hover:border-forest-600/40 hover:bg-forest-50"
          >
            View All Products <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* (f) Why DPD Agro 4-Card Grid */}
      <section className="border-y border-hairline bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-micro font-semibold text-leaf-600">
              Why DPD Agro
            </span>
            <h2 className="mt-1.5 font-display font-semibold text-forest-900">
              Built for wholesale buyers, not retail carts.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Transparent city-level rates, clear MOQ requirements, and direct WhatsApp confirmation keep procurement simple for kitchens and traders.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col rounded-2xl border border-hairline bg-cream p-6 transition-all duration-200 hover:-translate-y-1 hover:border-forest-200 hover:shadow-card-hover"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-900 text-lime">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-sm font-medium text-muted/60">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-forest-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* (g) Forest-800 Bulk Quote CTA Band */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-forest-800 px-6 py-12 text-white shadow-card-hover sm:px-12 sm:py-16 lg:px-16">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-lime/20 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-20 left-1/4 h-64 w-64 rounded-full bg-forest-600/50 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-micro font-semibold text-lime">
                Bulk Orders &middot; 100 kg+
              </span>
              <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
                Need regular wholesale dispatches for your city?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-forest-100/85 sm:text-base">
                Pick your delivery area across Mumbai, Pune, Kolhapur, Nashik, Surat, or Vadodara to check live wholesale pricing and place an order in minutes.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-lime px-6 py-3.5 text-sm font-semibold text-forest-900 shadow-sm transition hover:bg-white group"
              >
                <span>Browse Catalogue</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/location"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <MapPin className="h-4 w-4 text-lime" />
                <span>Select Delivery City</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
