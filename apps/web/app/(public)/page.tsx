"use client";

import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Search, MapPin, ChevronRight, Sprout, ChevronLeft } from "lucide-react";
import { useEffect, useState } from "react";

function getFallbackImage(name: string) {
  const n = name.toLowerCase();
  if (n.includes("capsicum") || n.includes("pepper")) return "https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&q=80&w=400";
  if (n.includes("broccoli")) return "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&q=80&w=400";
  if (n.includes("mango")) return "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=400";
  return "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=400";
}

export default function HomePage() {
  const supabase = createClient();
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [currentBanner, setCurrentBanner] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const { data: catData } = await supabase.from("categories").select("id, name, slug").limit(6);
      if (catData) setCategories(catData);

      const { data: prodData } = await supabase
        .from("products")
        .select(`id, name, slug, packaging, min_order_quantity, unit, origin, image_url, categories ( name )`)
        .eq("is_available", true)
        .order("created_at", { ascending: false })
        .limit(10);
      if (prodData) setProducts(prodData);

      const { data: bannerData } = await supabase
        .from("offers")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      if (bannerData) setBanners(bannerData);

      setLoading(false);
    };
    fetchData();
  }, [supabase]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [banners.length]);

  return (
    <div className="flex flex-col bg-neutral-50 min-h-screen">
      
      {/* Header Section */}
      <section className="bg-forest-600 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="relative max-w-2xl mx-auto mb-8">
            <div className="flex items-center overflow-hidden rounded-lg bg-white shadow-lg">
              <div className="pl-4 text-neutral-400"><Search className="h-5 w-5" /></div>
              <input type="text" placeholder="Search for vegetables, fruits, pulses..." className="w-full px-4 py-3 text-neutral-700 focus:outline-none" />
              <button className="bg-leaf-500 px-6 py-3 font-semibold text-white hover:bg-leaf-600 transition">Search</button>
            </div>
          </div>
        </div>
      </section>

      {/* --- THE FLIPKART-STYLE SLIDER --- */}
      {banners.length > 0 && (
        <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 -mt-4 mb-8">
          {/* Fixed height container for the banner */}
          <div className="relative w-full h-[200px] sm:h-[300px] md:h-[400px] rounded-2xl overflow-hidden shadow-xl bg-neutral-200 group">
            {banners.map((banner, index) => (
              <Link 
                key={banner.id} 
                href={banner.link_url || "/products"}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${index === currentBanner ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
              >
                {/* object-cover makes the image fill the space beautifully */}
                <Image 
                  src={banner.image_url} 
                  alt={banner.title} 
                  fill 
                  className="object-cover"
                  priority={index === 0} 
                />
              </Link>
            ))}

            {/* Slider Arrows */}
            {banners.length > 1 && (
              <>
                <button 
                  onClick={() => setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/70 hover:bg-white text-forest-900 p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button 
                  onClick={() => setCurrentBanner((prev) => (prev + 1) % banners.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/70 hover:bg-white text-forest-900 p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            {/* Slider Dots */}
            {banners.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                {banners.map((_, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => setCurrentBanner(idx)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${idx === currentBanner ? 'bg-forest-700 w-6' : 'bg-white/70'}`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Category Strip */}
      <section className="bg-white border-b border-neutral-200">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 overflow-x-auto pb-2 scrollbar-hide">
            <span className="text-sm font-bold text-neutral-400 uppercase tracking-wider shrink-0">Categories:</span>
            {categories.map((category) => (
              <Link key={category.id} href={`/products?category=${category.slug}`} className="flex items-center gap-2 whitespace-nowrap rounded-full bg-neutral-50 px-4 py-2 text-sm font-medium text-neutral-700 ring-1 ring-neutral-200 hover:bg-forest-50 hover:text-forest-700 hover:ring-forest-200 transition">
                <Sprout className="h-4 w-4 text-leaf-500" />{category.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 w-full">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-neutral-900">Best Selling Wholesale Items</h2>
            <p className="mt-1 text-sm text-neutral-500">Minimum order quantities apply. Request a quote for bulk pricing.</p>
          </div>
          <Link href="/products" className="text-sm font-bold text-forest-600 hover:text-forest-800 flex items-center gap-1">View All <ChevronRight className="h-4 w-4" /></Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {products.map((product) => (
            <Link key={product.id} href={`/products/${product.slug}`} className="group flex flex-col overflow-hidden rounded-xl bg-white border border-neutral-200 hover:shadow-lg transition duration-300">
              <div className="relative aspect-square overflow-hidden bg-neutral-100">
                <Image src={product.image_url || getFallbackImage(product.name)} alt={product.name} fill sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw" className="object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute top-2 left-2 rounded bg-white/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-forest-700 shadow-sm backdrop-blur-sm">
                  {(product.categories as any)?.name || "Produce"}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-semibold text-neutral-900 group-hover:text-forest-600 transition line-clamp-1">{product.name}</h3>
                <div className="mt-1 flex items-center text-xs text-neutral-500"><MapPin className="mr-1 h-3 w-3" />{product.origin || "India"}</div>
                <div className="mt-3 flex flex-wrap gap-1"><span className="rounded bg-neutral-100 px-2 py-1 text-[10px] font-medium text-neutral-600">MOQ: {product.min_order_quantity} {product.unit}</span></div>
                <div className="mt-auto pt-4"><div className="w-full rounded-lg bg-forest-50 py-2 text-center text-sm font-bold text-forest-700 group-hover:bg-forest-600 group-hover:text-white transition">Request Quote</div></div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
