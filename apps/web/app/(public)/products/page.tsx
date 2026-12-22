"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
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
          className="animate-pulse overflow-hidden rounded-2xl border border-hairline bg-white shadow-sm"
        >
          <div className="aspect-[4/3] w-full bg-neutral-100" />
          <div className="space-y-3 p-5">
            <div className="h-5 w-2/3 rounded bg-neutral-100" />
            <div className="h-3.5 w-full rounded bg-neutral-100" />
            <div className="h-10 w-full rounded-xl bg-neutral-100 mt-4" />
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

        setCategories(
          catData
            .map((cat) => ({ ...cat, product_count: counts[cat.id] || 0 }))
            .filter((cat) => cat.product_count > 0)
        );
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
          `id, name, slug, description, packaging, min_order_quantity, unit, origin, image_url, categories!inner ( name, slug )`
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

  const getCategoryLabel = (cat: CategoryWithCount) =>
    cat.slug === "exotic-vegetables" ? t("exoticVegetables") : cat.name;

  const activeCategoryObj = categories.find((c) => c.slug === currentCategory);
  const activeCategoryName = activeCategoryObj
    ? getCategoryLabel(activeCategoryObj)
    : currentCategory;
  const hasFilters = Boolean(currentCategory || currentSearch);

  return (
    <div className="min-h-screen bg-cream py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean Header */}
        <div className="mb-8 flex flex-col gap-3 border-b border-hairline pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold text-forest-900 sm:text-4xl">
              {t("catalogueTitle")}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {currentSearch
                ? `${t("searchResultsFor")} "${currentSearch}"`
                : t("catalogueSubtitle")}
            </p>
          </div>
          {!loading && (
            <span className="inline-flex self-start sm:self-auto rounded-full border border-hairline bg-white px-4 py-1.5 text-xs font-semibold text-forest-900">
              {products.length}{" "}
              {products.length === 1
                ? t("productCountSingular")
                : t("productCountPlural")}
            </span>
          )}
        </div>

        {/* Active Filter Chips */}
        {hasFilters && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-muted mr-1">
              {t("activeFilters")}:
            </span>
            {currentCategory && (
              <button
                type="button"
                onClick={() => navigateWithFilters("", currentSearch)}
                className="inline-flex items-center gap-1.5 rounded-full border border-forest-200 bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-900"
              >
                {activeCategoryName}
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {currentSearch && (
              <button
                type="button"
                onClick={() => navigateWithFilters(currentCategory, "")}
                className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/30 bg-terracotta-50 px-3 py-1 text-xs font-semibold text-terracotta-600"
              >
                &ldquo;{currentSearch}&rdquo;
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => router.push("/products")}
              className="ml-1 text-xs font-semibold text-muted underline underline-offset-4 hover:text-forest-900"
            >
              {t("clearFilters")}
            </button>
          </div>
        )}

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Mobile Filter */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-xl border border-hairline bg-white px-4 py-3 text-sm font-semibold text-forest-900 shadow-sm"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-forest-600" />
                {activeCategoryName || t("chooseCategory")}
              </span>
              {isMobileFilterOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            {isMobileFilterOpen && (
              <div className="mt-2 rounded-xl border border-hairline bg-white p-3 shadow-md space-y-1">
                <button
                  type="button"
                  onClick={() => handleCategorySelect("")}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${
                    !currentCategory
                      ? "bg-forest-900 text-white"
                      : "text-ink hover:bg-cream"
                  }`}
                >
                  <span>{t("allProducts")}</span>
                  <span className="text-xs opacity-80">{totalActiveCount}</span>
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.slug)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${
                      currentCategory === cat.slug
                        ? "bg-forest-900 text-white"
                        : "text-ink hover:bg-cream"
                    }`}
                  >
                    <span>{getCategoryLabel(cat)}</span>
                    <span className="text-xs opacity-80">{cat.product_count}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:w-60 shrink-0">
            <div className="sticky top-28 rounded-2xl border border-hairline bg-white p-5 shadow-sm">
              <p className="mb-3 flex items-center gap-2 border-b border-hairline pb-2.5 text-micro font-semibold text-forest-900">
                <SlidersHorizontal className="h-3.5 w-3.5 text-forest-600" />
                {t("ourCategories")}
              </p>

              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleCategorySelect("")}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                    !currentCategory
                      ? "bg-forest-900 text-white"
                      : "text-ink hover:bg-cream"
                  }`}
                >
                  <span>{t("allProducts")}</span>
                  <span className="text-xs opacity-80">{totalActiveCount}</span>
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.slug)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                      currentCategory === cat.slug
                        ? "bg-forest-900 text-white"
                        : "text-ink hover:bg-cream"
                    }`}
                  >
                    <span className="truncate pr-2">{getCategoryLabel(cat)}</span>
                    <span className="text-xs opacity-80">{cat.product_count}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <ProductGridSkeleton />
            ) : products.length === 0 ? (
              <div className="rounded-2xl border border-hairline bg-white px-6 py-16 text-center shadow-sm">
                <SearchX className="mx-auto h-10 w-10 text-muted" />
                <h3 className="mt-4 font-display text-2xl font-semibold text-forest-900">
                  {t("noProducts")}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                  {t("noProductsDesc")}
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/products")}
                  className="mt-6 rounded-full bg-forest-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-900"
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
