"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useMemo, useRef } from "react";
import {
  Menu,
  X,
  UserCircle,
  Globe,
  Heart,
  LogOut,
  MapPin,
  ChevronDown,
  Search,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useWishlist } from "@/lib/wishlist/WishlistContext";
import { useLocation } from "@/lib/LocationContext";
import { createClient } from "@/lib/supabase/client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { Language } from "@/lib/i18n/translations";

const LANGUAGE_OPTIONS: { code: Language; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "mr", label: "मराठी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "gu", label: "ગુજરાતી" },
  { code: "kn", label: "ಕನ್ನಡ" },
];

type NavCategory = { id: string; name: string; slug: string };

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const logoTapRef = useRef<{ count: number; lastTap: number }>({ count: 0, lastTap: 0 });
  const [activeCategories, setActiveCategories] = useState<NavCategory[]>([
    { id: "fallback-exotic", name: "Exotic Vegetables", slug: "exotic-vegetables" },
  ]);

  const { language, setLanguage, t } = useLanguage();
  const { wishlist } = useWishlist();
  const { currentZone, currentArea } = useLocation();

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createClient(), []);

  const urlSearch = searchParams.get("search") || "";
  const urlCategory = searchParams.get("category") || "";
  const [searchQuery, setSearchQuery] = useState(urlSearch);

  useEffect(() => {
    setSearchQuery(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    setIsMounted(true);
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    Promise.all([
      supabase.from("categories").select("id, name, slug").order("name"),
      supabase.from("products").select("category_id").eq("is_available", true),
    ]).then(([catRes, prodRes]) => {
      if (catRes.data && prodRes.data) {
        const activeIds = new Set(prodRes.data.map((p) => p.category_id));
        const filtered = catRes.data.filter((c) => activeIds.has(c.id));
        if (filtered.length > 0) setActiveCategories(filtered);
      }
    });

    return () => authListener.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const now = Date.now();
    if (now - logoTapRef.current.lastTap > 1500) {
      logoTapRef.current.count = 1;
    } else {
      logoTapRef.current.count += 1;
    }
    logoTapRef.current.lastTap = now;

    if (logoTapRef.current.count >= 5) {
      e.preventDefault();
      logoTapRef.current.count = 0;
      logoTapRef.current.lastTap = 0;
      setIsOpen(false);
      router.push("/admin/login");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsOpen(false);
    router.push("/");
    router.refresh();
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (value === "" && pathname === "/products") {
      router.push(
        urlCategory
          ? `/products?category=${encodeURIComponent(urlCategory)}`
          : "/products"
      );
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsOpen(false);
    const trimmed = searchQuery.trim();
    router.push(
      trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : "/products"
    );
  };

  const locationLabel = currentArea
    ? currentArea.name === currentZone?.zone_name
      ? currentZone?.zone_name
      : `${currentArea.name}, ${currentZone?.zone_name}`
    : currentZone
    ? currentZone.zone_name
    : t("selectCity");

  const getCategoryLabel = (cat: NavCategory) =>
    cat.slug === "exotic-vegetables" ? t("exoticVegetables") : cat.name;

  const isAllActive = pathname === "/products" && !urlCategory;

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-hairline transition-shadow duration-300 ${
        scrolled ? "shadow-md" : "shadow-none"
      }`}
    >
      {/* Row 1: Clean Main Bar */}
      <div className="mx-auto flex h-[68px] sm:h-[72px] max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-8">
        {/* Brand + Location */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 shrink">
          <Link
            href="/"
            onClick={handleLogoClick}
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink select-none touch-manipulation group"
            aria-label="DPD Agro Enterprises Home"
          >
            <Image
              src="/logo.png"
              alt="DPD Agro Enterprises"
              width={38}
              height={38}
              className="h-8 w-8 sm:h-9 sm:w-9 object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
              priority
            />
            <span className="block font-display text-[15px] leading-tight sm:text-lg lg:text-xl font-semibold tracking-tight text-forest-900 truncate">
              DPD Agro Enterprises
            </span>
          </Link>

          <button
            type="button"
            onClick={() => router.push("/location")}
            className="hidden md:flex shrink-0 items-center gap-1.5 rounded-lg bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-900 transition hover:bg-forest-100"
          >
            <MapPin className="h-3.5 w-3.5 text-forest-600 shrink-0" />
            <span className="max-w-[140px] truncate">{locationLabel}</span>
            <ChevronDown className="h-3.5 w-3.5 text-forest-600 shrink-0" />
          </button>
        </div>

        {/* Clean Search */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden lg:flex flex-1 max-w-lg relative"
          role="search"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="w-full rounded-full border border-hairline bg-cream py-2 pl-10 pr-4 text-sm text-ink placeholder:text-muted/80 focus:border-forest-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600/15"
          />
        </form>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <label className="hidden lg:flex items-center gap-1.5 rounded-lg border border-hairline bg-white px-2.5 py-1.5 text-xs font-semibold text-ink cursor-pointer hover:border-forest-200">
            <Globe className="h-3.5 w-3.5 text-forest-600 shrink-0" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label={t("languageLabel")}
              className="bg-transparent text-xs font-semibold text-ink focus:outline-none cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <Link
            href="/wishlist"
            aria-label={t("wishlist")}
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-ink transition hover:bg-forest-50 hover:text-forest-600"
          >
            <Heart className="h-5 w-5" />
            {isMounted && wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          <div className="hidden sm:flex items-center">
            {isMounted && user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/account"
                  className="text-xs font-semibold text-forest-900 hover:text-forest-600 max-w-[110px] truncate"
                >
                  {user.user_metadata?.full_name || t("myAccount")}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label={t("signOut")}
                  title={t("signOut")}
                  className="rounded-full p-1.5 text-muted hover:bg-red-50 hover:text-red-600 transition"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="flex items-center gap-1.5 rounded-full bg-forest-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-900"
              >
                <UserCircle className="h-4 w-4" />
                <span>{t("login")}</span>
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-hairline text-ink"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Row 2: Simple Category & Nav Links */}
      <div className="hidden lg:block border-t border-hairline/70 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <Link
            href="/products"
            className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
              isAllActive
                ? "bg-forest-900 text-white"
                : "text-ink hover:bg-forest-50 hover:text-forest-900"
            }`}
          >
            {t("allProducts")}
          </Link>
          {activeCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${encodeURIComponent(cat.slug)}`}
              className={`rounded-full px-4 py-1 text-xs font-semibold transition ${
                urlCategory === cat.slug
                  ? "bg-forest-900 text-white"
                  : "text-ink hover:bg-forest-50 hover:text-forest-900"
              }`}
            >
              {getCategoryLabel(cat)}
            </Link>
          ))}
          <span className="mx-2 h-3.5 w-px bg-hairline" aria-hidden="true" />
          <Link
            href="/about"
            className={`px-3 py-1 text-xs font-medium transition ${
              pathname === "/about" ? "text-forest-600 font-semibold" : "text-muted hover:text-forest-900"
            }`}
          >
            {t("about")}
          </Link>
          <Link
            href="/markets"
            className={`px-3 py-1 text-xs font-medium transition ${
              pathname === "/markets" ? "text-forest-600 font-semibold" : "text-muted hover:text-forest-900"
            }`}
          >
            {t("markets")}
          </Link>
          <Link
            href="/contact"
            className={`px-3 py-1 text-xs font-medium transition ${
              pathname === "/contact" ? "text-forest-600 font-semibold" : "text-muted hover:text-forest-900"
            }`}
          >
            {t("contact")}
          </Link>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="lg:hidden border-t border-hairline bg-white shadow-xl animate-slide-down">
          <div className="space-y-3 px-4 py-4">
            <form onSubmit={handleSearchSubmit} className="relative" role="search">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder={t("searchPlaceholder")}
                className="w-full rounded-full border border-hairline bg-cream py-2.5 pl-10 pr-4 text-sm focus:border-forest-600 focus:outline-none"
              />
            </form>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                router.push("/location");
              }}
              className="flex w-full items-center gap-2.5 rounded-xl bg-forest-50 px-3.5 py-2.5 text-left text-sm font-semibold text-forest-900"
            >
              <MapPin className="h-4 w-4 text-forest-600 shrink-0" />
              <span className="truncate">
                {t("deliveringTo")}: {locationLabel}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-1.5 text-sm">
              <Link href="/" onClick={() => setIsOpen(false)} className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-cream">
                {t("home")}
              </Link>
              <Link href="/products" onClick={() => setIsOpen(false)} className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-cream">
                {t("allProducts")}
              </Link>
              <Link href="/about" onClick={() => setIsOpen(false)} className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-cream">
                {t("about")}
              </Link>
              <Link href="/contact" onClick={() => setIsOpen(false)} className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-cream">
                {t("contact")}
              </Link>
              <Link href="/wishlist" onClick={() => setIsOpen(false)} className="rounded-lg px-3 py-2 font-medium text-ink hover:bg-cream">
                {t("wishlist")} ({isMounted ? wishlist.length : 0})
              </Link>
            </div>

            <label className="flex items-center justify-between rounded-xl border border-hairline bg-cream px-3.5 py-2.5">
              <span className="flex items-center gap-2 text-xs font-semibold text-muted">
                <Globe className="h-4 w-4 text-forest-600" />
                {t("languageLabel")}
              </span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-transparent text-sm font-semibold text-ink focus:outline-none"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            {isMounted && user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/account"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 rounded-full bg-forest-50 py-2.5 text-center text-sm font-semibold text-forest-900"
                >
                  {t("myAccount")}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600"
                >
                  {t("signOut")}
                </button>
              </div>
            ) : (
              <Link
                href="/auth/login"
                onClick={() => setIsOpen(false)}
                className="block rounded-full bg-forest-600 py-2.5 text-center text-sm font-semibold text-white"
              >
                {t("login")}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
