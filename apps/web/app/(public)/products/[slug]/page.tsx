"use client";

import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  ChevronRight,
  Heart,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Scale,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { useLocation } from "@/lib/LocationContext";
import { useWishlist } from "@/lib/wishlist/WishlistContext";
import ProductCard from "@/components/products/ProductCard";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=85&w=900";

function getPackTiers(minOrderQuantity: number) {
  const base = minOrderQuantity > 0 ? minOrderQuantity : 100;
  return base === 100 ? [100, 250, 500] : [base, Math.round(base * 2.5), base * 5];
}

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const { currentZone, currentArea } = useLocation();
  const { wishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [zoneRate, setZoneRate] = useState<number>(0);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState("");
  const [addressDetails, setAddressDetails] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [imgSrc, setImgSrc] = useState(FALLBACK_IMAGE);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null);
      }
    );
    return () => authListener.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { data: prodData } = await supabase
        .from("products")
        .select(
          `id, name, slug, description, grade, origin, packaging, min_order_quantity, unit, price, image_url, categories ( name, slug )`
        )
        .eq("slug", slug)
        .single();

      if (prodData) {
        let resolvedRate = Number(prodData.price || 0);

        if (currentZone?.id) {
          const { data: locPrice } = await supabase
            .from("product_location_prices")
            .select("price")
            .eq("product_id", prodData.id)
            .eq("zone_id", currentZone.id)
            .single();

          if (locPrice && locPrice.price !== null && locPrice.price !== undefined) {
            resolvedRate = Number(locPrice.price);
          } else if (currentZone.extra_rate_per_kg) {
            resolvedRate = resolvedRate + Number(currentZone.extra_rate_per_kg);
          }
        }

        setProduct(prodData);
        setZoneRate(resolvedRate);
        setImgSrc(prodData.image_url || FALLBACK_IMAGE);
        setQuantity((prodData.min_order_quantity || 100).toString());

        const { data: related } = await supabase
          .from("products")
          .select(
            `id, name, slug, packaging, min_order_quantity, unit, origin, image_url, categories ( name, slug )`
          )
          .eq("is_available", true)
          .neq("id", prodData.id)
          .limit(3);

        setRelatedProducts(related || []);
      } else {
        setProduct(null);
      }

      setLoading(false);
    };

    if (slug) fetchData();
  }, [slug, supabase, currentZone?.id, currentZone?.extra_rate_per_kg]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-cream px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-forest-900">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-muted">
          This wholesale item may have been removed or is currently unavailable.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex rounded-full bg-forest-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-900"
        >
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const unit = product.unit || "kg";
  const minQty = Number(product.min_order_quantity) > 0 ? Number(product.min_order_quantity) : 100;
  const parsedQty = Number(quantity);
  const isQuantityValid = Number.isFinite(parsedQty) && parsedQty >= minQty;
  const totalAmount = isQuantityValid ? parsedQty * zoneRate : 0;
  const packTiers = getPackTiers(minQty);
  const isLiked = isMounted && wishlist.includes(product.id);
  const categoryName = (product.categories as any)?.name || "Exotic Vegetables";
  const locationLabel = currentArea
    ? `${currentArea.name}, ${currentZone?.zone_name}`
    : currentZone
    ? currentZone.zone_name
    : null;

  const handleProceed = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!isQuantityValid) {
      setFormError(`Minimum order quantity is ${minQty} ${unit}.`);
      return;
    }

    if (!currentZone) {
      router.push(`/location?redirect=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }

    if (!addressDetails.trim()) {
      setFormError("Please enter your exact delivery address.");
      return;
    }

    const {
      data: { user: latestUser },
    } = await supabase.auth.getUser();

    if (!latestUser) {
      router.push(`/auth/login?redirect=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }

    router.push(
      `/checkout?product=${encodeURIComponent(product.slug)}&qty=${encodeURIComponent(
        String(parsedQty)
      )}&address=${encodeURIComponent(addressDetails.trim())}&zone=${encodeURIComponent(
        currentZone.id
      )}`
    );
  };

  const specs = [
    { label: "Origin", value: product.origin || "India", icon: MapPin },
    { label: "Grade", value: product.grade || "Wholesale Grade", icon: Sprout },
    { label: "Packaging", value: product.packaging || "Bulk Crate / Bag", icon: Package },
    { label: "MOQ", value: `${minQty} ${unit}`, icon: Scale },
  ];

  return (
    <div className="min-h-screen bg-cream pb-20 pt-8 sm:pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted"
        >
          <Link href="/" className="transition hover:text-forest-900">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <Link href="/products" className="transition hover:text-forest-900">
            Products
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <span className="text-forest-900 font-semibold truncate">{product.name}</span>
        </nav>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Sticky Large Image */}
          <div className="lg:col-span-6">
            <div className="lg:sticky lg:top-32">
              <div className="relative aspect-square overflow-hidden rounded-3xl border border-hairline bg-gradient-to-br from-[#F7F5F0] via-[#F2F0E9] to-[#E9E6DD] p-6 shadow-sm">
                <span className="absolute left-5 top-5 z-10 rounded-full border border-hairline bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-forest-900 shadow-sm">
                  {categoryName}
                </span>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={isLiked ? "Remove from wishlist" : "Save to wishlist"}
                  className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-white/95 shadow-sm transition hover:scale-105"
                >
                  <Heart
                    className={`h-5 w-5 transition-colors ${
                      isLiked ? "fill-terracotta text-terracotta" : "text-muted"
                    }`}
                  />
                </button>

                <Image
                  src={imgSrc}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain p-8"
                  onError={() => setImgSrc(FALLBACK_IMAGE)}
                />
              </div>
            </div>
          </div>

          {/* Right: Editorial Details & Order Form */}
          <div className="lg:col-span-6 flex flex-col">
            <span className="text-micro font-semibold text-leaf-600">
              {categoryName}
            </span>
            <h1 className="mt-2 font-display text-3xl font-semibold text-forest-900 sm:text-4xl lg:text-5xl">
              {product.name}
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              {product.description ||
                "Fresh wholesale produce sorted for consistent commercial quality and bulk dispatch across our serviceable cities."}
            </p>

            {/* Specs Grid */}
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {specs.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="rounded-2xl border border-hairline bg-white p-3.5 shadow-sm"
                  >
                    <Icon className="h-4 w-4 text-forest-600 mb-2" />
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                      {spec.label}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-ink leading-snug">
                      {spec.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Order Form Card */}
            <div className="mt-8 rounded-3xl border border-hairline bg-white p-6 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4 mb-5">
                <div>
                  <h2 className="font-display text-xl font-semibold text-forest-900">
                    Wholesale Order Details
                  </h2>
                  <p className="text-xs text-muted mt-0.5">
                    Pricing is calculated using your selected parent city.
                  </p>
                </div>

                {currentZone ? (
                  <Link
                    href={`/location?redirect=${encodeURIComponent(`/products/${slug}`)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-forest-100 bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-900 transition hover:bg-forest-100"
                  >
                    <MapPin className="h-3.5 w-3.5 text-forest-600" />
                    <span className="max-w-[160px] truncate">{locationLabel}</span>
                  </Link>
                ) : (
                  <Link
                    href={`/location?redirect=${encodeURIComponent(`/products/${slug}`)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/30 bg-terracotta-50 px-3 py-1.5 text-xs font-semibold text-terracotta-600 transition hover:bg-terracotta-100"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Select City</span>
                  </Link>
                )}
              </div>

              <form onSubmit={handleProceed} className="space-y-5">
                {/* Quantity + Quick Pack Chips */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="order-qty"
                      className="text-sm font-semibold text-ink"
                    >
                      Quantity ({unit}){" "}
                      <span className="text-xs font-medium text-muted">
                        &middot; Min {minQty} {unit}
                      </span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      {packTiers.map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => {
                            setQuantity(String(tier));
                            setFormError(null);
                          }}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                            Number(quantity) === tier
                              ? "bg-forest-900 text-white"
                              : "border border-hairline bg-cream text-muted hover:border-forest-600/40 hover:text-forest-900"
                          }`}
                        >
                          {tier} {unit}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="order-qty"
                    type="number"
                    min={minQty}
                    step={1}
                    value={quantity}
                    onChange={(e) => {
                      setQuantity(e.target.value);
                      setFormError(null);
                    }}
                    className={`w-full rounded-xl border bg-cream/60 px-4 py-3 text-sm font-semibold text-ink transition focus:bg-white focus:outline-none focus:ring-2 ${
                      !isQuantityValid && quantity
                        ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                        : "border-hairline focus:border-forest-600 focus:ring-forest-600/15"
                    }`}
                  />
                  {!isQuantityValid && quantity && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Minimum order quantity is {minQty} {unit}.
                    </p>
                  )}
                </div>

                {/* Exact Address */}
                <div>
                  <label
                    htmlFor="delivery-address"
                    className="block text-sm font-semibold text-ink mb-2"
                  >
                    Exact Delivery Address *
                  </label>
                  <input
                    id="delivery-address"
                    type="text"
                    placeholder="Shop / warehouse name, street, landmark..."
                    value={addressDetails}
                    onChange={(e) => {
                      setAddressDetails(e.target.value);
                      setFormError(null);
                    }}
                    className="w-full rounded-xl border border-hairline bg-cream/60 px-4 py-3 text-sm text-ink placeholder:text-muted/80 transition focus:border-forest-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600/15"
                    required
                  />
                </div>

                {/* Live Location-Based Pricing Summary */}
                {currentZone ? (
                  isQuantityValid && (
                    <div className="rounded-2xl border border-forest-100 bg-forest-50/70 p-4 space-y-2.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted">
                          Rate for {currentZone.zone_name}
                        </span>
                        <span className="font-semibold text-forest-900">
                          ₹{zoneRate.toLocaleString("en-IN")} / {unit}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-t border-forest-100 pt-2.5">
                        <span className="text-sm font-semibold text-forest-900">
                          Estimated Total
                        </span>
                        <span className="font-display text-2xl font-semibold text-terracotta">
                          ₹{totalAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="rounded-2xl border border-terracotta/25 bg-terracotta-50 p-4 flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-terracotta shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed text-ink">
                      <p className="font-semibold text-terracotta-600">
                        Select a delivery city to unlock live pricing
                      </p>
                      <p className="mt-0.5 text-muted">
                        Choose your point inside our 6 serviceable cities (Mumbai, Pune, Kolhapur, Nashik, Surat, Vadodara).
                      </p>
                    </div>
                  </div>
                )}

                {formError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Primary CTA */}
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-forest-600 px-6 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-900 group"
                >
                  <span>
                    {!currentZone
                      ? "Select Delivery Location"
                      : !user
                      ? "Login & Proceed to Checkout"
                      : "Proceed to Checkout"}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>

                {!user && currentZone && (
                  <p className="text-center text-xs text-muted">
                    You&apos;ll be asked to sign in to save your order and continue to WhatsApp confirmation.
                  </p>
                )}
              </form>
            </div>

            {/* Trust Badges */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-2xl border border-hairline bg-white px-4 py-3 text-xs font-semibold text-forest-900">
                <Banknote className="h-4 w-4 text-leaf-600 shrink-0" />
                <span>COD &amp; Bank Transfer</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl border border-hairline bg-white px-4 py-3 text-xs font-semibold text-forest-900">
                <MessageCircle className="h-4 w-4 text-leaf-600 shrink-0" />
                <span>WhatsApp Order Desk</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl border border-hairline bg-white px-4 py-3 text-xs font-semibold text-forest-900">
                <ShieldCheck className="h-4 w-4 text-leaf-600 shrink-0" />
                <span>Graded Wholesale Lots</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Mushrooms Row */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 border-t border-hairline pt-14">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <span className="text-micro font-semibold text-leaf-600">
                  Explore More
                </span>
                <h2 className="mt-1.5 font-display font-semibold text-forest-900">
                  Related mushrooms
                </h2>
              </div>
              <Link
                href="/products"
                className="text-sm font-semibold text-forest-600 transition hover:text-forest-900"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
