"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { MapPin, Search, SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";
import ProductCard from "@/components/products/ProductCard";

export default function ProductsPage() {
  const supabase = createClient();
  
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // State for the mobile filter toggle
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Fetch Categories and Products
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      // 1. Fetch Categories
      const { data: catData } = await supabase
        .from("categories")
        .select("id, name, slug")
        .order("name");
      if (catData) setCategories(catData);

      // 2. Fetch Products with filters
      let query = supabase
        .from("products")
        .select(`
          id, name, slug, packaging, min_order_quantity, unit, origin, image_url, 
          categories ( name, slug )
        `)
        .eq("is_available", true);

      if (selectedCategory) {
        query = query.eq("categories.slug", selectedCategory);
      }
      
      if (searchQuery) {
        query = query.ilike("name", `%${searchQuery}%`);
      }

      const { data: prodData } = await query;
      if (prodData) setProducts(prodData);

      setLoading(false);
    };

    fetchData();
  }, [selectedCategory, searchQuery, supabase]);

  // Handle Category Selection
  const handleCategorySelect = (slug: string | null) => {
    setSelectedCategory(slug);
    setIsMobileFilterOpen(false); // Close the mobile menu after selection
  };

  return (
    <div className="bg-neutral-50 min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-forest-700">Wholesale Catalogue</h1>
          <p className="mt-2 text-neutral-600">Browse our full range of fresh produce and pulses.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* SIDEBAR: Desktop always visible, Mobile hidden by default */}
          <aside className={`w-full lg:w-64 shrink-0 transition-all duration-300 ${isMobileFilterOpen ? 'block' : 'hidden lg:block'}`}>
            <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm sticky top-24">
              <div className="flex items-center gap-2 mb-4 font-semibold text-neutral-900 border-b border-neutral-100 pb-3">
                <SlidersHorizontal className="h-4 w-4" /> Categories
              </div>
              
              <div className="space-y-1">
                <button
                  onClick={() => handleCategorySelect(null)}
                  className={`w-full text-left block rounded-lg px-3 py-2 text-sm transition ${!selectedCategory ? 'bg-forest-50 text-forest-700 font-medium' : 'text-neutral-600 hover:bg-neutral-50'}`}
                >
                  All Products
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategorySelect(cat.slug)}
                    className={`w-full text-left block rounded-lg px-3 py-2 text-sm transition ${selectedCategory === cat.slug ? 'bg-forest-50 text-forest-700 font-medium' : 'text-neutral-600 hover:bg-neutral-50'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <div className="flex-1">
            
            {/* Top Bar: Mobile Filter Toggle + Search */}
            <div className="mb-6 flex flex-col gap-3">
              
              {/* Mobile Category Toggle Button (Only visible on mobile) */}
              <button 
                onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                className="lg:hidden flex items-center justify-between w-full px-4 py-3 bg-white border border-neutral-200 rounded-lg shadow-sm text-neutral-700 font-medium"
              >
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  {selectedCategory ? `Category: ${categories.find(c => c.slug === selectedCategory)?.name}` : "Browse Categories"}
                </div>
                {isMobileFilterOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
              </button>

              {/* Search Bar */}
              <form 
                onSubmit={(e) => e.preventDefault()} 
                className="flex gap-2 w-full"
              >
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-full rounded-lg border border-neutral-300 py-2.5 pl-10 pr-4 focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
                  />
                </div>
                <button type="submit" className="rounded-lg bg-forest-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-700 transition">
                  Search
                </button>
              </form>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-forest-600"></div>
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-xl border border-neutral-200 bg-white p-12 text-center">
                <h3 className="text-lg font-medium text-neutral-900">No products found</h3>
                <p className="mt-2 text-sm text-neutral-500">Try adjusting your search or category filters.</p>
                <button onClick={() => { setSelectedCategory(null); setSearchQuery(""); }} className="mt-6 text-sm font-medium text-forest-600 hover:text-forest-800">
                  Clear all filters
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