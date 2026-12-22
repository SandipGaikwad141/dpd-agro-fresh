"use client";

import Link from "next/link";
import Image from "next/image";
import { Smartphone, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERVICEABLE_CITIES = [
  "Mumbai",
  "Pune",
  "Kolhapur",
  "Nashik",
  "Surat",
  "Vadodara",
] as const;

export default function Footer() {
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === "A") {
        e.preventDefault();
        router.push("/admin/login");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  return (
    <footer className="bg-forest-900 text-neutral-200 font-sans">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {/* Column 1: Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1">
                <Image
                  src="/logo.png"
                  alt="DPD Agro Enterprises"
                  width={32}
                  height={32}
                  className="object-contain"
                />
              </div>
              <span className="font-display text-lg font-semibold text-white">
                DPD Agro
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-forest-100/80 max-w-xs">
              {t("footerTagline")}
            </p>
          </div>

          {/* Column 2: Shop */}
          <div>
            <h3 className="text-micro font-semibold text-lime mb-4">
              {t("footerShop")}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/products?category=exotic-vegetables"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  {t("exoticVegetables")}
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  {t("allProducts")}
                </Link>
              </li>
              <li>
                <Link
                  href="/wishlist"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  {t("savedWishlist")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div>
            <h3 className="text-micro font-semibold text-lime mb-4">
              {t("footerCompany")}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/about"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  {t("about")}
                </Link>
              </li>
              <li>
                <Link
                  href="/import-export"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  {t("importExport")}
                </Link>
              </li>
              <li>
                <Link
                  href="/markets"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  {t("markets")}
                </Link>
              </li>
              <li>
                <Link
                  href="/location"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  {t("deliveryZones")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Help */}
          <div>
            <h3 className="text-micro font-semibold text-lime mb-4">
              {t("footerHelp")}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/contact"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  {t("contact")}
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  {t("faq")}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  {t("terms")}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  {t("privacy")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: App */}
          <div>
            <h3 className="text-micro font-semibold text-lime mb-4">
              {t("footerApp")}
            </h3>
            <p className="text-sm text-forest-100/80 mb-3 leading-relaxed">
              {t("footerAppDesc")}
            </p>
            <div className="flex flex-col gap-2 max-w-[168px]">
              <Link
                href="/contact"
                className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <Play className="h-4 w-4 text-lime shrink-0" />
                Google Play
              </Link>
              <Link
                href="/contact"
                className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <Smartphone className="h-4 w-4 text-lime shrink-0" />
                App Store
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Serviceable Cities */}
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-micro font-semibold text-lime text-center mb-2.5">
            {t("footerCities")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-y-1 text-sm text-forest-100/90">
            {SERVICEABLE_CITIES.map((city, idx) => (
              <span key={city} className="inline-flex items-center">
                <Link href="/location" className="hover:text-lime transition">
                  {city}
                </Link>
                {idx !== SERVICEABLE_CITIES.length - 1 && (
                  <span className="mx-3 text-white/25" aria-hidden="true">
                    |
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Copyright & Hidden Admin Trigger */}
      <div className="border-t border-white/10 bg-forest-950 py-5 text-center text-xs text-forest-100/60">
        <p>
          <span
            onClick={() => router.push("/admin/login")}
            className="cursor-pointer transition hover:text-lime"
            title="Admin"
          >
            &copy; {new Date().getFullYear()}
          </span>{" "}
          {t("footerRights")}
        </p>
      </div>
    </footer>
  );
}
