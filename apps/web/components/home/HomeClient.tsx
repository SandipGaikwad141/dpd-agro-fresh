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
  ShieldCheck,
  Sprout,
  Sparkles,
  Truck,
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

  const trustItems = [
    { icon: Sparkles, label: "Exotic Vegetables Only" },
    { icon: Truck, label: "6 Serviceable Cities" },
    { icon: ShieldCheck, label: "Quality Graded Stock" },
    { icon: Banknote, label: "COD & Bank Transfer" },
  ];

  return (
    <div className="bg-cream text-ink overflow-x-hidden">
      {/* Announcement Bar */}
      <div className="bg-forest-900 text-forest-50">
        <div className="mx-auto max-w-7xl px-4 py-2 text-center text-[11px] sm:text-xs font-medium tracking-wide sm:px-6 lg:px-8">
          {t("announcementBar")}
        </div>
      </div>

      {/* Elevated Split Hero */}
      <section className="relative border-b border-hairline/80 bg-gradient-to-br from-white via-cream to-forest-50/40 overflow-hidden">
        {/* Soft Decorative Glows */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-lime/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 sm:h-80 sm:w-80 rounded-full bg-leaf-500/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Copy */}
            <div className="lg:col-span-6 animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-forest-600/15 bg-white/80 px-3.5 py-1.5 text-[11px] sm:text-micro font-semibold text-forest-900 shadow-sm backdrop-blur-sm">
                <Sprout className="h-3.5 w-3.5 text-leaf-600" />
                {t("heroEyebrow")}
              </span>

              <h1 className="mt-5 font-display font-semibold text-forest-900">
                {t("heroTitle")}
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-lg">
                {t("heroSubtitle")}
              </p>

              <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <Link
                  href="/products"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-forest-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-forest-900 hover:shadow-lg"
                >
                  {t("browseCatalogue")}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/location"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-hairline bg-white px-6 py-3 text-sm font-semibold text-forest-900 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-forest-600/40 hover:shadow-md"
                >
                  <MapPin className="h-4 w-4 text-forest-600" />
                  {t("requestBulkQuote")}
                </Link>
              </div>

              {/* 3 Stat Chips */}
              <div className="mt-8 sm:mt-9 grid grid-cols-3 gap-3 sm:gap-6 border-t border-hairline pt-6">
                <div className="rounded-2xl bg-white/70 px-3 py-2.5 sm:bg-transparent sm:p-0 border border-hairline/60 sm:border-0">
                  <p className="font-display text-lg sm:text-2xl font-semibold text-forest-900">
                    {t("statCities")}
                  </p>
                  <p className="text-[11px] sm:text-xs text-muted">{t("statCitiesSub")}</p>
                </div>
                <div className="rounded-2xl bg-white/70 px-3 py-2.5 sm:bg-transparent sm:p-0 border border-hairline/60 sm:border-0">
                  <p className="font-display text-lg sm:text-2xl font-semibold text-terracotta">
                    {t("statMoq")}
                  </p>
                  <p className="text-[11px] sm:text-xs text-muted">{t("statMoqSub")}</p>
                </div>
                <div className="rounded-2xl bg-white/70 px-3 py-2.5 sm:bg-transparent sm:p-0 border border-hairline/60 sm:border-0">
                  <p className="font-display text-lg sm:text-2xl font-semibold text-forest-900">
                    {t("statCod")}
                  </p>
                  <p className="text-[11px] sm:text-xs text-muted">{t("statCodSub")}</p>
                </div>
              </div>
            </div>

            {/* Hero Studio Photo */}
            <div className="lg:col-span-6 animate-scale-in animation-delay-100">
              <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#F5F2EB] shadow-card-hover ring-1 ring-forest-900/5">
                <Image
                  src="/images/products/button-1.jpg"
                  alt="Fresh wholesale exotic mushrooms"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/20 via-transparent to-transparent" />
                <div className="animate-float-slow absolute bottom-3 left-3 sm:bottom-5 sm:left-5 rounded-2xl border border-white/60 bg-white/95 px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-lg backdrop-blur-md">
                  <p className="text-xs font-bold text-forest-900 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-leaf-500 animate-pulse-soft" />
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

      {/* Subtle Trust Strip */}
      <section className="border-b border-hairline bg-white/70">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {trustItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-forest-900 animate-fade-up"
                style={{ animationDelay: `${idx * 70}ms` }}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-50 text-forest-600">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="truncate">{item.label}</span>
              </div>
            );
          })}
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
                className="group relative h-44 overflow-hidden rounded-2xl border border-hairline bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <Image
                  src={banner.image_url}
                  alt={banner.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Clean Products Row */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4 animate-fade-up">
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
            className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-forest-600 transition hover:text-forest-900 group"
          >
            {t("viewAll")}
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, idx) => (
            <div
              key={product.id}
              className="animate-fade-up"
              style={{ animationDelay: `${idx * 90}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 rounded-full border border-forest-600/30 bg-white px-5 py-2.5 text-sm font-semibold text-forest-900 shadow-sm"
          >
            {t("viewAll")} <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 4-Column Why Section */}
      <section className="border-t border-hairline bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display font-semibold text-forest-900 mb-10 text-center animate-fade-up">
            {t("whyHeading")}
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-2xl border border-hairline bg-cream p-6 transition-all duration-300 hover:-translate-y-1 hover:border-forest-600/25 hover:bg-white hover:shadow-card-hover animate-fade-up"
                  style={{ animationDelay: `${idx * 80}ms` }}
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-900 text-lime mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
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

      {/* Cities CTA Band */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:py-14 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 px-6 py-10 sm:px-10 sm:py-12 text-center text-white shadow-card-hover sm:flex-row sm:text-left">
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-lime/15 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative">
            <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
              {t("ctaHeading")}
            </h2>
            <p className="mt-2 text-sm text-forest-100/85">
              {t("ctaSubtitle")}
            </p>
          </div>
          <Link
            href="/location"
            className="relative inline-flex shrink-0 items-center gap-2 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-forest-900 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-lg"
          >
            <MapPin className="h-4 w-4" />
            {t("ctaBtn")}
          </Link>
        </div>
      </section>
    </div>
  );
}
