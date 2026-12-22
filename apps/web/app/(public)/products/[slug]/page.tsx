"use client";

import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Loader2,
  MapPin,
  Package,
  Scale,
  Sparkles,
  Sprout,
} from "lucide-react";
import { useLocation } from "@/lib/LocationContext";
import { useWishlist } from "@/lib/wishlist/WishlistContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import ProductCard from "@/components/products/ProductCard";
import {
  getLocalizedProductCopy,
  getProductGallerySlides,
} from "@/lib/products/media";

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
  const { language, t } = useLanguage();

  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [zoneRate, setZoneRate] = useState<number>(0);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState("");
  const [addressDetails, setAddressDetails] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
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
    setActiveSlide(0);
  }, [slug]);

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
        setQuantity((prodData.min_order_quantity || 100).toString());

        const { data: related } = await supabase
          .from("products")
          .select(
            `id, name, slug, description, packaging, min_order_quantity, unit, origin, image_url, categories ( name, slug )`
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
          {t("productNotFound")}
        </h1>
        <Link
          href="/products"
          className="mt-6 inline-flex rounded-full bg-forest-600 px-6 py-3 text-sm font-semibold text-white"
        >
          {t("backToCatalogue")}
        </Link>
      </div>
    );
  }

  const localized = getLocalizedProductCopy(product, language);
  const slides = getProductGallerySlides(product, language);
  const safeSlideIdx = Math.min(activeSlide, slides.length - 1);
  const currentSlide = slides[safeSlideIdx];

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };
  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const unit = product.unit || "kg";
  const minQty = Number(product.min_order_quantity) > 0 ? Number(product.min_order_quantity) : 100;
  const parsedQty = Number(quantity);
  const isQuantityValid = Number.isFinite(parsedQty) && parsedQty >= minQty;
  const totalAmount = isQuantityValid ? parsedQty * zoneRate : 0;
  const packTiers = getPackTiers(minQty);
  const isLiked = isMounted && wishlist.includes(product.id);
  const categoryLabel =
    product.categories?.slug === "exotic-vegetables"
      ? t("exoticVegetables")
      : product.categories?.name || t("exoticVegetables");

  const locationLabel = currentArea
    ? currentArea.name === currentZone?.zone_name
      ? currentZone?.zone_name
      : `${currentArea.name}, ${currentZone?.zone_name}`
    : currentZone
    ? currentZone.zone_name
    : null;

  const handleProceed = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!isQuantityValid) {
      setFormError(`${t("qtyError")} ${minQty} ${unit}.`);
      return;
    }

    if (!currentZone) {
      router.push(`/location?redirect=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }

    if (!addressDetails.trim()) {
      setFormError(t("addressError"));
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
    { label: t("origin"), value: product.origin || "India", icon: MapPin },
    { label: t("gradeLabel"), value: product.grade || t("gradeDefault"), icon: Sprout },
    { label: t("packagingLabel"), value: product.packaging || t("packagingDefault"), icon: Package },
    { label: t("moq"), value: `${minQty} ${unit}`, icon: Scale },
  ];

  return (
    <div className="min-h-screen bg-cream pb-20 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted">
          <Link href="/" className="hover:text-forest-900">
            {t("home")}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <Link href="/products" className="hover:text-forest-900">
            {t("products")}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <span className="font-semibold text-forest-900">{localized.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* LEFT: Flipkart-Style Sliding Multi-Angle Gallery */}
          <div className="lg:col-span-6">
            <div className="lg:sticky lg:top-28 space-y-4">
              {/* Main Active Slide */}
              <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-hairline bg-[#F5F2EB] shadow-sm">
                {/* Wishlist Button */}
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-sm transition hover:scale-105"
                >
                  <Heart
                    className={`h-5 w-5 ${
                      isLiked ? "fill-terracotta text-terracotta" : "text-muted"
                    }`}
                  />
                </button>

                {/* Slide Badge */}
                <span className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-forest-900/90 px-3 py-1 text-[11px] font-semibold text-lime shadow-sm backdrop-blur-sm">
                  {t(currentSlide.labelKey)}
                </span>

                {/* Slide Content */}
                {currentSlide.kind === "image" ? (
                  <Image
                    key={currentSlide.src}
                    src={currentSlide.src}
                    alt={`${localized.name} — ${currentSlide.caption}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-opacity duration-300"
                  />
                ) : (
                  <div className="relative flex h-full w-full flex-col justify-between bg-forest-900 p-7 text-white sm:p-9">
                    <Image
                      src={currentSlide.src}
                      alt={localized.name}
                      fill
                      className="object-cover opacity-20"
                    />
                    <div className="relative z-10 mt-8">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/20 px-3 py-1 text-[11px] font-semibold text-lime">
                        <Sparkles className="h-3.5 w-3.5" />
                        {t("advantagesTitle")}
                      </span>
                      <h3 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">
                        {localized.name}
                      </h3>
                    </div>

                    <ul className="relative z-10 space-y-3 my-auto py-4">
                      {localized.advantages.map((adv, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-sm font-medium leading-snug text-forest-50 sm:text-base"
                        >
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-lime mt-0.5" />
                          <span>{adv}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-forest-100/90">
                      <span>{t("moq")}: {minQty} {unit}</span>
                      <span>{t("statCod")} &amp; Bank Transfer</span>
                    </div>
                  </div>
                )}

                {/* Prev / Next Slide Arrows */}
                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevSlide}
                      aria-label="Previous slide"
                      className="absolute left-3 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-forest-900 shadow-md transition hover:bg-white"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextSlide}
                      aria-label="Next slide"
                      className="absolute right-3 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-forest-900 shadow-md transition hover:bg-white"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                {/* Bottom Caption Bar */}
                {currentSlide.kind === "image" && (
                  <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-5 pb-4 pt-10 flex items-end justify-between gap-3">
                    <p className="text-xs font-medium text-white sm:text-sm">
                      {currentSlide.caption}
                    </p>
                    <span className="shrink-0 rounded-full bg-black/50 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      {safeSlideIdx + 1} / {slides.length}
                    </span>
                  </div>
                )}
              </div>

              {/* Thumbnail Selector Strip */}
              <div className="grid grid-cols-4 gap-3">
                {slides.map((slide, idx) => {
                  const isActive = idx === safeSlideIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      className={`group relative aspect-square overflow-hidden rounded-2xl border-2 transition ${
                        isActive
                          ? "border-forest-600 ring-2 ring-forest-600/20"
                          : "border-hairline hover:border-forest-300"
                      }`}
                    >
                      {slide.kind === "image" ? (
                        <Image
                          src={slide.src}
                          alt={t(slide.labelKey)}
                          fill
                          sizes="120px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-forest-900 p-2 text-center text-lime">
                          <Sparkles className="h-5 w-5 mb-1" />
                          <span className="text-[10px] font-bold leading-tight text-white">
                            {t("slideAdvantages")}
                          </span>
                        </div>
                      )}
                      <span className="absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-center text-[10px] font-semibold text-white truncate px-1">
                        {t(slide.labelKey)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: Details, Advantages & Clean Order Box */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-micro font-semibold text-leaf-600">
                {categoryLabel}
              </span>
              <h1 className="mt-1.5 font-display text-3xl font-semibold text-forest-900 sm:text-4xl">
                {localized.name}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                {localized.description}
              </p>
            </div>

            {/* Key Advantages Card */}
            {localized.advantages.length > 0 && (
              <div className="rounded-2xl border border-forest-100 bg-white p-5 shadow-sm">
                <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-forest-900 mb-3.5">
                  <Sparkles className="h-4 w-4 text-leaf-600" />
                  {t("advantagesTitle")}
                </h2>
                <ul className="space-y-2.5">
                  {localized.advantages.map((adv, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-ink leading-snug"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-leaf-600 mt-0.5" />
                      <span>{adv}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Simple Specs Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {specs.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-hairline bg-white p-3.5"
                  >
                    <Icon className="h-4 w-4 text-forest-600 mb-1.5" />
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                      {spec.label}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-ink">
                      {spec.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Clean Order Form */}
            <div className="rounded-2xl border border-hairline bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4 mb-5">
                <div>
                  <h2 className="font-display text-xl font-semibold text-forest-900">
                    {t("orderDetailsTitle")}
                  </h2>
                  <p className="text-xs text-muted mt-0.5">
                    {t("pricingParentNote")}
                  </p>
                </div>

                <Link
                  href={`/location?redirect=${encodeURIComponent(`/products/${slug}`)}`}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    currentZone
                      ? "bg-forest-50 text-forest-900 hover:bg-forest-100"
                      : "bg-terracotta-50 text-terracotta-600 hover:bg-terracotta-100"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{locationLabel || t("selectCity")}</span>
                </Link>
              </div>

              <form onSubmit={handleProceed} className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label
                      htmlFor="order-qty"
                      className="text-sm font-semibold text-ink"
                    >
                      {t("quantityLabel")} ({unit}) &middot; {t("minLabel")} {minQty}
                    </label>
                    <div className="flex gap-1.5">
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
                              : "border border-hairline bg-cream text-muted hover:text-forest-900"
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
                    value={quantity}
                    onChange={(e) => {
                      setQuantity(e.target.value);
                      setFormError(null);
                    }}
                    className={`w-full rounded-xl border bg-cream/60 px-4 py-3 text-sm font-semibold text-ink focus:bg-white focus:outline-none ${
                      !isQuantityValid && quantity
                        ? "border-red-400"
                        : "border-hairline focus:border-forest-600"
                    }`}
                  />
                  {!isQuantityValid && quantity && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {t("qtyError")} {minQty} {unit}.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="delivery-address"
                    className="block text-sm font-semibold text-ink mb-2"
                  >
                    {t("addressLabel")} *
                  </label>
                  <input
                    id="delivery-address"
                    type="text"
                    placeholder={t("addressPlaceholder")}
                    value={addressDetails}
                    onChange={(e) => {
                      setAddressDetails(e.target.value);
                      setFormError(null);
                    }}
                    className="w-full rounded-xl border border-hairline bg-cream/60 px-4 py-3 text-sm text-ink placeholder:text-muted/80 focus:border-forest-600 focus:bg-white focus:outline-none"
                    required
                  />
                </div>

                {currentZone ? (
                  isQuantityValid && (
                    <div className="rounded-xl border border-forest-100 bg-forest-50 p-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted">
                          {t("rateFor")} {currentZone.zone_name}
                        </span>
                        <span className="font-semibold text-forest-900">
                          ₹{zoneRate.toLocaleString("en-IN")} / {unit}
                        </span>
                      </div>
                      <div className="flex justify-between items-center border-t border-forest-100 pt-2">
                        <span className="font-semibold text-forest-900">
                          {t("estimatedTotal")}
                        </span>
                        <span className="font-display text-2xl font-semibold text-terracotta">
                          ₹{totalAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  )
                ) : (
                  <p className="rounded-xl border border-terracotta/25 bg-terracotta-50 px-4 py-3 text-xs font-semibold text-terracotta-600">
                    {t("selectLocationFirst")}
                  </p>
                )}

                {formError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-forest-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-forest-900"
                >
                  <span>
                    {!currentZone
                      ? t("selectLocationBtn")
                      : !user
                      ? t("loginAndProceedBtn")
                      : t("proceedCheckout")}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                {!user && currentZone && (
                  <p className="text-center text-xs text-muted">{t("loginNote")}</p>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* More Products Row */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-hairline pt-12">
            <h2 className="mb-8 font-display font-semibold text-forest-900">
              {t("relatedProducts")}
            </h2>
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
