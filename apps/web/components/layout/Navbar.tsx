"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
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
  ArrowUpRight,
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

type NavCategory = {
  id: string;
  name: string;
  slug: string;
};

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isMounted, setIsMounted] = useState(false);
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

    // Only surface categories that have at least one active product
    Promise.all([
      supabase.from("categories").select("id, name, slug").order("name"),
      supabase.from("products").select("category_id").eq("is_available", true),
    ]).then(([catRes, prodRes]) => {
      const catData = catRes.data;
      const prodData = prodRes.data;
      if (catData && prodData) {
        const activeIds = new Set(prodData.map((p) => p.category_id));
        const filtered = catData.filter((c) => activeIds.has(c.id));
        if (filtered.length > 0) {
          setActiveCategories(filtered);
        }
      }
    });

    return () => authListener.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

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
      if (urlCategory) {
        router.push(`/products?category=${encodeURIComponent(urlCategory)}`);
      } else {
        router.push("/products");
      }
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsOpen(false);
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  };

  const locationLabel = currentArea
    ? `${currentArea.name}, ${currentZone?.zone_name}`
    : currentZone
    ? currentZone.zone_name
    : "Select city";

  const navLinks = [
    { name: t("home"), href: "/" },
    { name: t("products"), href: "/products" },
    { name: t("about"), href: "/about" },
    { name: t("importExport"), href: "/import-export" },
    { name: t("markets"), href: "/markets" },
    { name: t("contact"), href: "/contact" },
  ];

  const isAllPillActive = pathname === "/products" && !urlCategory;

  return (
    <header className="sticky top-0 z-50 w-full bg-white/85 backdrop-blur-md border-b border-hairline">
      {/* Row 1: Brand, Location, Search, Actions */}
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-5 lg:px-8">
        {/* Logo + Location */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 border border-forest-100 p-1 transition group-hover:border-forest-300">
              <Image
                src="/logo.png"
                alt="DPD Agro Enterprises"
                width={36}
                height={36}
                className="object-contain"
                priority
              />
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="font-display text-lg font-semibold tracking-tight text-forest-900">
                DPD Agro
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted mt-0.5">
                Wholesale Produce
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => router.push("/location")}
            className="hidden md:flex items-center gap-2 rounded-full border border-hairline bg-cream px-3.5 py-1.5 text-left transition hover:border-forest-600/40 hover:bg-forest-50/70 group"
            aria-label="Choose delivery location"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest-900 text-lime shrink-0">
              <MapPin className="h-3.5 w-3.5" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                Delivering to
              </span>
              <span className="flex items-center gap-1 text-xs font-semibold text-forest-900">
                <span className="max-w-[132px] truncate">{locationLabel}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted group-hover:text-forest-600 shrink-0" />
              </span>
            </span>
          </button>
        </div>

        {/* Center Search Bar (Desktop) */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden lg:flex flex-1 max-w-xl relative"
          role="search"
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search button, oyster, dry mushrooms..."
            aria-label="Search wholesale products"
            className="w-full rounded-full border border-hairline bg-cream/90 py-2.5 pl-11 pr-20 text-sm text-ink placeholder:text-muted/80 transition focus:border-forest-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600/15"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-forest-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-forest-600"
          >
            Search
          </button>
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Language Select (Desktop) */}
          <label className="hidden lg:flex items-center gap-1.5 rounded-full border border-hairline bg-white px-2.5 py-1.5 text-xs font-medium text-ink transition hover:border-forest-600/40 cursor-pointer">
            <Globe className="h-3.5 w-3.5 text-forest-600 shrink-0" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label="Select language"
              className="bg-transparent text-xs font-semibold text-ink focus:outline-none cursor-pointer pr-0.5"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          {/* Wishlist */}
          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-white text-ink transition hover:border-forest-600/40 hover:text-forest-600"
          >
            <Heart className="h-4 w-4" />
            {isMounted && wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-white shadow-sm">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Account / Login */}
          <div className="hidden sm:flex items-center">
            {isMounted && user ? (
              <div className="flex items-center gap-2 rounded-full border border-hairline bg-white pl-3 pr-2 py-1">
                <Link
                  href="/account"
                  className="text-xs font-semibold text-forest-900 hover:text-forest-600 transition max-w-[110px] truncate"
                >
                  {user.user_metadata?.full_name || "My Account"}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign Out"
                  aria-label="Sign Out"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-muted hover:bg-red-50 hover:text-red-600 transition"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="flex items-center gap-1.5 rounded-full border border-hairline bg-white px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-forest-600/40 hover:text-forest-600"
              >
                <UserCircle className="h-4 w-4 text-forest-600" />
                <span>Login</span>
              </Link>
            )}
          </div>

          {/* Bulk Quote CTA */}
          <Link
            href="/products"
            className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-forest-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-forest-900 group"
          >
            <span>Bulk Quote</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-white text-ink transition hover:border-forest-600/40"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Row 2: Centered Category Pills */}
      <div className="hidden lg:block border-t border-hairline/70 bg-white/70">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2.5 px-4 py-2.5 sm:px-6 lg:px-8 no-scrollbar overflow-x-auto">
          <Link
            href="/products"
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition ${
              isAllPillActive
                ? "bg-forest-900 text-white shadow-sm"
                : "border border-hairline bg-cream text-ink hover:border-forest-600/40 hover:bg-forest-50 hover:text-forest-900"
            }`}
          >
            All
          </Link>
          {activeCategories.map((cat) => {
            const isActive = urlCategory === cat.slug;
            return (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition ${
                  isActive
                    ? "bg-forest-900 text-white shadow-sm"
                    : "border border-hairline bg-cream text-ink hover:border-forest-600/40 hover:bg-forest-50 hover:text-forest-900"
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
          <span className="mx-2 h-4 w-px bg-hairline" aria-hidden="true" />
          <nav className="flex items-center gap-5" aria-label="Primary navigation">
            {navLinks
              .filter((l) => l.href !== "/products")
              .map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`whitespace-nowrap text-xs font-semibold transition ${
                      isActive
                        ? "text-forest-600"
                        : "text-muted hover:text-forest-900"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
          </nav>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="lg:hidden border-t border-hairline bg-white shadow-card-hover max-h-[calc(100vh-72px)] overflow-y-auto">
          <div className="mx-auto max-w-7xl space-y-4 px-4 pb-6 pt-4 sm:px-6">
            {/* Search */}
            <form onSubmit={handleSearchSubmit} className="relative" role="search">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search mushrooms & produce..."
                aria-label="Search wholesale products"
                className="w-full rounded-full border border-hairline bg-cream py-2.5 pl-11 pr-20 text-sm text-ink placeholder:text-muted focus:border-forest-600 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-forest-900 px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                Go
              </button>
            </form>

            {/* Location Picker Button */}
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                router.push("/location");
              }}
              className="flex w-full items-center gap-3 rounded-2xl border border-forest-100 bg-forest-50 p-3.5 text-left"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest-900 text-lime">
                <MapPin className="h-4 w-4" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted">
                  Delivering to
                </span>
                <span className="block truncate text-sm font-semibold text-forest-900">
                  {locationLabel}
                </span>
              </span>
              <ChevronDown className="h-4 w-4 -rotate-90 text-forest-600 shrink-0" />
            </button>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-2">
              <Link
                href="/products"
                onClick={() => setIsOpen(false)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  isAllPillActive
                    ? "bg-forest-900 text-white"
                    : "border border-hairline bg-cream text-ink"
                }`}
              >
                All
              </Link>
              {activeCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${encodeURIComponent(cat.slug)}`}
                  onClick={() => setIsOpen(false)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    urlCategory === cat.slug
                      ? "bg-forest-900 text-white"
                      : "border border-hairline bg-cream text-ink"
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            {/* Links */}
            <nav className="grid grid-cols-2 gap-1.5 border-t border-hairline pt-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    pathname === link.href
                      ? "bg-forest-50 text-forest-900 font-semibold"
                      : "text-ink hover:bg-cream"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                href="/wishlist"
                onClick={() => setIsOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink hover:bg-cream"
              >
                Wishlist ({isMounted ? wishlist.length : 0})
              </Link>
            </nav>

            {/* Language + Account */}
            <div className="flex flex-col gap-3 border-t border-hairline pt-4">
              <label className="flex items-center justify-between rounded-xl border border-hairline bg-cream px-3.5 py-2.5">
                <span className="flex items-center gap-2 text-xs font-semibold text-muted uppercase tracking-wider">
                  <Globe className="h-4 w-4 text-forest-600" />
                  Language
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
                    className="flex-1 rounded-full border border-hairline bg-white py-2.5 text-center text-sm font-semibold text-forest-900"
                  >
                    {user.user_metadata?.full_name || "My Account"}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full border border-hairline bg-white py-2.5 text-sm font-semibold text-ink"
                >
                  <UserCircle className="h-4 w-4 text-forest-600" />
                  Login / Register
                </Link>
              )}

              <Link
                href="/products"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-full bg-forest-600 py-3 text-sm font-semibold text-white shadow-sm"
              >
                Bulk Quote
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
