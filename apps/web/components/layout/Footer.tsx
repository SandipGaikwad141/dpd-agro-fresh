"use client";

import Link from "next/link";
import Image from "next/image";
import { Globe, MessageCircle, Mail, Phone, Smartphone, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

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

  // Hidden Admin Keyboard Shortcut (Ctrl + Shift + A)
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
      {/* Main 5-Column Grid */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
          {/* Column 1: Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-3 mb-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
                <Image
                  src="/logo.png"
                  alt="DPD Agro Enterprises"
                  width={36}
                  height={36}
                  className="object-contain"
                />
              </div>
              <div className="leading-tight">
                <span className="block font-display text-lg font-semibold text-white">
                  DPD Agro
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-lime">
                  Enterprises
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-forest-100/80 mb-6 max-w-xs">
              B2B wholesale fresh produce and mushrooms supplied in bulk lots across Maharashtra and Gujarat.
            </p>
            <div className="flex items-center gap-2.5">
              <Link
                href="/contact"
                aria-label="Contact us"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-forest-100 transition hover:border-lime hover:bg-lime hover:text-forest-900"
              >
                <MessageCircle className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                aria-label="Email"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-forest-100 transition hover:border-lime hover:bg-lime hover:text-forest-900"
              >
                <Mail className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                aria-label="Phone"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-forest-100 transition hover:border-lime hover:bg-lime hover:text-forest-900"
              >
                <Phone className="h-4 w-4" />
              </Link>
              <Link
                href="/import-export"
                aria-label="Trade"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-forest-100 transition hover:border-lime hover:bg-lime hover:text-forest-900"
              >
                <Globe className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Column 2: Shop */}
          <div>
            <h3 className="text-micro font-semibold text-lime mb-5">Shop</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href="/products?category=exotic-vegetables"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  Exotic Vegetables
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/wishlist"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div>
            <h3 className="text-micro font-semibold text-lime mb-5">Company</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href="/about"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/import-export"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  Import &amp; Export
                </Link>
              </li>
              <li>
                <Link
                  href="/markets"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  Markets Served
                </Link>
              </li>
              <li>
                <Link
                  href="/location"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  Delivery Zones
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Help */}
          <div>
            <h3 className="text-micro font-semibold text-lime mb-5">Help</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href="/contact"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  FAQs
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-forest-100/80 transition hover:text-white"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: App */}
          <div>
            <h3 className="text-micro font-semibold text-lime mb-5">App</h3>
            <p className="text-sm text-forest-100/80 mb-4 leading-relaxed">
              Manage wholesale orders and city pricing on mobile.
            </p>
            <div className="flex flex-col gap-2.5 max-w-[180px]">
              <Link
                href="/contact"
                className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 transition hover:border-white/35 hover:bg-white/10"
              >
                <Play className="h-5 w-5 text-lime shrink-0" />
                <div className="leading-tight">
                  <div className="text-[9px] uppercase tracking-wider text-forest-100/70">
                    Get it on
                  </div>
                  <div className="text-xs font-semibold text-white">Google Play</div>
                </div>
              </Link>
              <Link
                href="/contact"
                className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 transition hover:border-white/35 hover:bg-white/10"
              >
                <Smartphone className="h-5 w-5 text-lime shrink-0" />
                <div className="leading-tight">
                  <div className="text-[9px] uppercase tracking-wider text-forest-100/70">
                    Download on
                  </div>
                  <div className="text-xs font-semibold text-white">App Store</div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Serviceable Cities — Single Centered Row */}
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-micro font-semibold text-lime text-center mb-3">
            Serviceable Cities
          </p>
          <div className="flex flex-wrap items-center justify-center gap-y-2 text-sm text-forest-100/90">
            {SERVICEABLE_CITIES.map((city, index) => (
              <span key={city} className="inline-flex items-center">
                <Link
                  href="/location"
                  className="font-medium transition hover:text-lime"
                >
                  {city}
                </Link>
                {index !== SERVICEABLE_CITIES.length - 1 && (
                  <span className="mx-3 text-white/25 select-none" aria-hidden="true">
                    |
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Copyright & Hidden Admin Trigger */}
      <div className="border-t border-white/10 bg-forest-950 py-5 px-4 text-center text-xs text-forest-100/60">
        <p>
          <span
            onClick={() => router.push("/admin/login")}
            className="cursor-pointer transition hover:text-lime"
            title="Admin"
          >
            &copy; {new Date().getFullYear()}
          </span>{" "}
          DPD Agro Enterprises. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
