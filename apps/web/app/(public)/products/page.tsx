"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  ChevronDown,
  ChevronUp,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import { useSearchParams, useRouter } from "next/navigation";
import { useLanguage } from "@/lib/i18n/LanguageContext";

type CategoryWithCount = {
  id: string;
  name: string;
  slug: string;
  product_count: number;
};

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-hairline bg-white p-3 shadow-sm"
        >
          <div className="aspect-[4/3] w-full rounded-xl bg-neutral-100" />
          <div className="space-y-3 px-1.5 pt-4 pb-2">
            <div className="h-5 w-2/3 rounded-md bg-neutral-100" />
            <div className="h-3.5 w-1/3 rounded-md bg-neutral-100" />
            <div className="flex gap-2 pt-1">
              <div className="h-6 w-20 rounded-full bg-neutral-100" />
              <div className="h-6 w-14 rounded-lg bg-neutral-100" />
            </div>
            <div className="h-10 w-full rounded-xl bg-neutral-100 mt-3" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ProductsPageContent() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const currentCategory = searchParams.get("category") || "";
  const currentSearch = searchParams.get("search") || "";

  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [totalActiveCount, setTotalActiveCount] = useState(0);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      const [{ data: catData }, { data: prodData }] = await Promise.all([
        supabase.from("categories").select("id, name, slug").order("name"),
        supabase.from("products").select("category_id").eq("is_available", true),
      ]);

      const activeList = prodData || [];
      setTotalActiveCount(activeList.length);

      if (catData) {
        const counts: Record<string, number> = {};
        activeList.forEach((p) => {
          counts[p.category_id] = (counts[p.category_id] || 0) + 1;
        });

        // Hide 0-count categories strictly
        const nonEmptyCats = catData
          .map((cat) => ({ ...cat, product_count: counts[cat.id] || 0 }))
          .filter((cat) => cat.product_count > 0);

        setCategories(nonEmptyCats);
      }
    };
    fetchCategories();
  }, [supabase]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      let query = supabase
        .from("products")
        .select(
          `id, name, slug, packaging, min_order_quantity, unit, origin, image_url, categories!inner ( name, slug )`
        )
        .eq("is_available", true);

      if (currentCategory) query = query.eq("categories.slug", currentCategory);
      if (currentSearch) query = query.ilike("name", `%${currentSearch}%`);

      const { data } = await query;
      setProducts(data || []);
      setLoading(false);
    };

    fetchProducts();
  }, [currentCategory, currentSearch, supabase]);

  const navigateWithFilters = (categorySlug: string, searchText: string) => {
    const params = new URLSearchParams();
    if (categorySlug) params.set("category", categorySlug);
    if (searchText) params.set("search", searchText);
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const handleCategorySelect = (slug: string) => {
    setIsMobileFilterOpen(false);
    navigateWithFilters(slug, currentSearch);
  };

  const activeCategoryName = categories.find(
    (c) => c.slug === currentCategory
  )?.name;
  const hasFilters = Boolean(currentCategory || currentSearch);

  return (
    <div className="min-h-screen bg-cream py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 flex flex-col gap-4 border-b border-hairline pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-micro font-semibold text-leaf-600">
              B2B Wholesale Supply
            </span>
            <h1 className="mt-2 font-display text-3xl font-semibold text-forest-900 sm:text-4xl lg:text-5xl">
              {t("catalogueTitle")}
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm text-muted sm:text-base">
              {currentSearch
                ? `${t("searchResultsFor")} "${currentSearch}"`
                : t("catalogueSubtitle")}
            </p>
          </div>
          {!loading && (
            <div className="inline-flex items-center self-start sm:self-auto rounded-full border border-hairline bg-white px-4 py-2 text-xs font-semibold text-forest-900 shadow-sm">
              {products.length} {products.length === 1 ? "product" : "products"}
            </div>
          )}
        </div>

        {/* Active Filter Chips */}
        {hasFilters && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted mr-1">
              Active filters:
            </span>
            {currentCategory && (
              <button
                type="button"
                onClick={() => navigateWithFilters("", currentSearch)}
                className="inline-flex items-center gap-1.5 rounded-full border border-forest-200 bg-forest-50 px-3.5 py-1.5 text-xs font-semibold text-forest-900 transition hover:bg-forest-100"
              >
                <span>{activeCategoryName || currentCategory}</span>
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {currentSearch && (
              <button
                type="button"
                onClick={() => navigateWithFilters(currentCategory, "")}
                className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/30 bg-terracotta-50 px-3.5 py-1.5 text-xs font-semibold text-terracotta-600 transition hover:bg-terracotta-100"
              >
                <span>Search: &ldquo;{currentSearch}&rdquo;</span>
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => router.push("/products")}
              className="ml-1 text-xs font-semibold text-muted underline underline-offset-4 transition hover:text-forest-900"
            >
              {t("clearFilters")}
            </button>
          </div>
        )}

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen((prev) => !prev)}
              aria-expanded={isMobileFilterOpen}
              className="flex w-full items-center justify-between rounded-2xl border border-hairline bg-white px-4 py-3.5 text-sm font-semibold text-forest-900 shadow-sm"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-forest-600" />
                {activeCategoryName
                  ? `${t("ourCategories")}: ${activeCategoryName}`
                  : t("chooseCategory")}
              </span>
              {isMobileFilterOpen ? (
                <ChevronUp className="h-4 w-4 text-muted" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted" />
              )}
            </button>

            {isMobileFilterOpen && (
              <div className="mt-3 rounded-2xl border border-hairline bg-white p-4 shadow-card-hover">
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => handleCategorySelect("")}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      !currentCategory
                        ? "bg-forest-900 text-white"
                        : "text-ink hover:bg-cream"
                    }`}
                  >
                    <span>{t("allProducts")}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        !currentCategory
                          ? "bg-white/20 text-lime"
                          : "bg-cream text-muted"
                      }`}
                    >
                      {totalActiveCount}
                    </span>
                  </button>

                  {categories.map((cat) => {
                    const isActive = currentCategory === cat.slug;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleCategorySelect(cat.slug)}
                        className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                          isActive
                            ? "bg-forest-900 text-white"
                            : "text-ink hover:bg-cream"
                        }`}
                      >
                        <span>{cat.name}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                            isActive
                              ? "bg-white/20 text-lime"
                              : "bg-cream text-muted"
                          }`}
                        >
                          {cat.product_count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:w-64 shrink-0">
            <div className="sticky top-32 rounded-2xl border border-hairline bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2 border-b border-hairline pb-3 text-micro font-semibold text-forest-900">
                <SlidersHorizontal className="h-3.5 w-3.5 text-forest-600" />
                <span>{t("ourCategories")}</span>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => handleCategorySelect("")}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                    !currentCategory
                      ? "bg-forest-900 text-white shadow-sm"
                      : "text-ink hover:bg-cream"
                  }`}
                >
                  <span>{t("allProducts")}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      !currentCategory
                        ? "bg-white/15 text-lime"
                        : "bg-cream text-muted"
                    }`}
                  >
                    {totalActiveCount}
                  </span>
                </button>

                {categories.map((cat) => {
                  const isActive = currentCategory === cat.slug;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategorySelect(cat.slug)}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                        isActive
                          ? "bg-forest-900 text-white shadow-sm"
                          : "text-ink hover:bg-cream"
                      }`}
                    >
                      <span className="truncate pr-2">{cat.name}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold shrink-0 ${
                          isActive
                            ? "bg-white/15 text-lime"
                            : "bg-cream text-muted"
                        }`}
                      >
                        {cat.product_count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 rounded-xl border border-forest-100 bg-forest-50 p-4">
                <p className="text-xs font-semibold text-forest-900">
                  Looking for a specific lot?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Use the search bar in the header or contact our wholesale desk for custom bulk orders.
                </p>
                <Link
                  href="/contact"
                  className="mt-3 inline-flex text-xs font-semibold text-forest-600 underline underline-offset-4 hover:text-forest-900"
                >
                  Contact wholesale desk
                </Link>
              </div>
            </div>
          </aside>

          {/* Product Grid Area */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <ProductGridSkeleton />
            ) : products.length === 0 ? (
              <div className="rounded-3xl border border-hairline bg-white px-6 py-16 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cream border border-hairline text-muted">
                  <SearchX className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold text-forest-900">
                  {t("noProducts")}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                  {currentSearch
                    ? `No active products matched "${currentSearch}". Try clearing your search to view all wholesale produce.`
                    : "No active products were found in this category right now."}
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/products")}
                  className="mt-6 rounded-full bg-forest-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-900"
                >
                  {t("clearFilters")}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ProductGridSkeleton />
          </div>
        </div>
      }
    >
      <ProductsPageContent />
    </Suspense>
  );
}
