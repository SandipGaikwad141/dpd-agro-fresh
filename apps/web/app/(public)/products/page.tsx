"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import { useSearchParams, useRouter } from "next/navigation";
import { useLanguage } from "@/lib/i18n/LanguageContext"; // <-- Import

function ProductsPageContent() {
  const supabase = createClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage(); // <-- Use hook
  
  const currentCategory = searchParams.get("category") || "";
  const currentSearch = searchParams.get("search") || "";

  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      const { data: catData } = await supabase.from("categories").select("id, name, slug").order("name");
      const { data: prodData } = await supabase.from("products").select("category_id").eq("is_available", true);

      if (catData) {
        const counts: Record<string, number> = {};
        prodData?.forEach(p => { counts[p.category_id] = (counts[p.category_id] || 0) + 1; });
        const catsWithCounts = catData.map(cat => ({ ...cat, product_count: counts[cat.id] || 0 }));
        setCategories(catsWithCounts);
      }
    };
    fetchCategories();
  }, [supabase]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      let query = supabase
        .from("products")
        .select(`id, name, slug, packaging, min_order_quantity, unit, origin, image_url, categories!inner ( name, slug )`)
        .eq("is_available", true);

      if (currentCategory) query = query.eq("categories.slug", currentCategory);
      if (currentSearch) query = query.ilike("name", `%${currentSearch}%`);

      const { data } = await query;
      if (data) setProducts(data);
      setLoading(false);
    };

    fetchProducts();
  }, [currentCategory, currentSearch, supabase]);

  const handleCategorySelect = (slug: string) => {
    setIsMobileFilterOpen(false);
    if (slug) router.push(`/products?category=${slug}`);
    else router.push(`/products`);
  };

  return (
    <div className="bg-neutral-50 min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <div className="mb-6">
          {/* Translated Title & Subtitle */}
          <h1 className="text-3xl font-bold text-forest-700">{t("catalogueTitle")}</h1>
          <p className="mt-2 text-neutral-600">
            {currentSearch ? `${t("searchResultsFor")} "${currentSearch}"` : t("catalogueSubtitle")}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          
          <aside className={`w-full lg:w-64 shrink-0 transition-all duration-300 ${isMobileFilterOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm sticky top-24">
              <div className="flex items-center gap-2 mb-4 font-semibold text-neutral-900 border-b border-neutral-100 pb-3">
                <SlidersHorizontal className="h-4 w-4" /> {t("ourCategories")}
              </div>
              
              <div className="space-y-1">
                <button
                  onClick={() => handleCategorySelect("")}
                  className={`w-full text-left block rounded-lg px-3 py-2 text-sm transition ${!currentCategory ? 'bg-forest-50 text-forest-700 font-medium' : 'text-neutral-600 hover:bg-neutral-50'}`}
                >
                  {t("allProducts")}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategorySelect(cat.slug)}
                    className={`w-full text-left flex justify-between items-center rounded-lg px-3 py-2 text-sm transition ${currentCategory === cat.slug ? 'bg-forest-50 text-forest-700 font-medium' : 'text-neutral-600 hover:bg-neutral-50'}`}
                  >
                    <span>{cat.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${currentCategory === cat.slug ? 'bg-forest-200 text-forest-800' : 'bg-neutral-100 text-neutral-500'}`}>
                      {cat.product_count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div className="flex-1">
            <div className="mb-6 flex flex-col gap-3">
              <button 
                onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                className="lg:hidden flex items-center justify-between w-full px-4 py-3 bg-white border border-neutral-200 rounded-lg shadow-sm text-neutral-700 font-medium"
              >
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  {currentCategory ? `${t("ourCategories")}: ${categories.find(c => c.slug === currentCategory)?.name}` : t("chooseCategory")}
                </div>
                {isMobileFilterOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
              </button>
            </div>

            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-forest-600"></div>
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-xl border border-neutral-200 bg-white p-12 text-center">
                <h3 className="text-lg font-medium text-neutral-900">{t("noProducts")}</h3>
                <button onClick={() => { router.push("/products"); }} className="mt-6 text-sm font-medium text-forest-600 hover:text-forest-800">
                  {t("clearFilters")}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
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
    <Suspense fallback={<div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-forest-600"></div></div>}>
      <ProductsPageContent />
    </Suspense>
  );
}