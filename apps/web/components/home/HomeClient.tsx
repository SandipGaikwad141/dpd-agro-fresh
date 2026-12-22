"use client";

import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/products/ProductCard";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  ArrowRight,
  Banknote,
  ChevronRight,
  MapPin,
  MessageCircle,
  Sprout,
} from "lucide-react";

type HomeClientProps = {
  products: any[];
  banners: any[];
};

export default function HomeClient({ products, banners }: HomeClientProps) {
  const { t } = useLanguage();

  const whyItems = [
    { icon: MapPin, title: t("why1Title"), desc: t("why1Desc") },
    { icon: Sprout, title: t("why2Title"), desc: t("why2Desc") },
    { icon: Banknote, title: t("why3Title"), desc: t("why3Desc") },
    { icon: MessageCircle, title: t("why4Title"), desc: t("why4Desc") },
  ];

  return (
    <div className="bg-cream text-ink">
      {/* Announcement Bar */}
      <div className="bg-forest-900 text-forest-50">
        <div className="mx-auto max-w-7xl px-4 py-2 text-center text-xs font-medium tracking-wide sm:px-6 lg:px-8">
          {t("announcementBar")}
        </div>
      </div>

      {/* Clean Split Hero */}
      <section className="border-b border-hairline/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Copy */}
            <div className="lg:col-span-6 animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-3.5 py-1 text-micro font-semibold text-forest-900">
                <Sprout className="h-3.5 w-3.5 text-leaf-600" />
                {t("heroEyebrow")}
              </span>

              <h1 className="mt-5 font-display font-semibold text-forest-900">
                {t("heroTitle")}
              </h1>

              <p className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
                {t("heroSubtitle")}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full bg-forest-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-900"
                >
                  {t("browseCatalogue")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/location"
                  className="inline-flex items-center gap-2 rounded-full border border-hairline bg-cream px-6 py-3 text-sm font-semibold text-forest-900 transition hover:border-forest-600/40"
                >
                  <MapPin className="h-4 w-4 text-forest-600" />
                  {t("requestBulkQuote")}
                </Link>
              </div>

              {/* 3 Simple Stats */}
              <div className="mt-9 flex flex-wrap items-center gap-8 border-t border-hairline pt-6">
                <div>
                  <p className="font-display text-2xl font-semibold text-forest-900">
                    {t("statCities")}
                  </p>
                  <p className="text-xs text-muted">{t("statCitiesSub")}</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-semibold text-terracotta">
                    {t("statMoq")}
                  </p>
                  <p className="text-xs text-muted">{t("statMoqSub")}</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-semibold text-forest-900">
                    {t("statCod")}
                  </p>
                  <p className="text-xs text-muted">{t("statCodSub")}</p>
                </div>
              </div>
            </div>

            {/* Hero Studio Photo */}
            <div className="lg:col-span-6 animate-fade-up animation-delay-100">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#F5F2EB] shadow-card-hover">
                <Image
                  src="/images/products/button-1.jpg"
                  alt="Fresh wholesale mushrooms"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute bottom-4 left-4 rounded-2xl bg-white/95 px-4 py-3 shadow-md backdrop-blur-sm">
                  <p className="text-xs font-bold text-forest-900 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-leaf-500" />
                    {t("freshStockBadge")}
                  </p>
                  <p className="text-[11px] text-muted mt-0.5">
                    {t("freshStockSub")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Active Offer Banners */}
      {banners.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {banners.map((banner) => (
              <Link
                key={banner.id}
                href={banner.link_url || "/products"}
                className="relative h-44 overflow-hidden rounded-2xl border border-hairline bg-white shadow-sm transition hover:shadow-card-hover"
              >
                <Image
                  src={banner.image_url}
                  alt={banner.title}
                  fill
                  className="object-cover"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Clean Products Row */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display font-semibold text-forest-900">
              {t("bestSelling")}
            </h2>
            <p className="mt-1.5 text-sm text-muted max-w-xl">
              {t("bestSellingSubtitle")}
            </p>
          </div>
          <Link
            href="/products"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-forest-600 hover:text-forest-900"
          >
            {t("viewAll")} <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Simple 4-Column Why Section */}
      <section className="border-t border-hairline bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display font-semibold text-forest-900 mb-10 text-center">
            {t("whyHeading")}
          </h2>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-hairline bg-cream p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900 text-lime mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-forest-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Simple Cities CTA Band */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-forest-800 px-8 py-12 text-center text-white sm:flex-row sm:text-left">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
              {t("ctaHeading")}
            </h2>
            <p className="mt-2 text-sm text-forest-100/85">
              {t("ctaSubtitle")}
            </p>
          </div>
          <Link
            href="/location"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-forest-900 transition hover:bg-white"
          >
            <MapPin className="h-4 w-4" />
            {t("ctaBtn")}
          </Link>
        </div>
      </section>
    </div>
  );
}
