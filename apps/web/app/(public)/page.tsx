import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { MapPin, ChevronRight, Sprout } from "lucide-react";

function getFallbackImage(name: string) {
  const n = name.toLowerCase();
  if (n.includes("capsicum") || n.includes("pepper")) return "https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&q=80&w=400";
  if (n.includes("broccoli")) return "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&q=80&w=400";
  if (n.includes("mushroom")) return "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=400";
  return "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=400";
}

export default async function HomePage() {
  const supabase = await createClient();

  const { data: categories } = await supabase.from("categories").select("id, name, slug").limit(6);
  
  const { data: products } = await supabase
    .from("products")
    .select(`id, name, slug, packaging, min_order_quantity, unit, origin, image_url, categories ( name )`)
    .eq("is_available", true)
    .order("created_at", { ascending: false })
    .limit(10);

  const { data: banners } = await supabase
    .from("offers")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col bg-neutral-50 min-h-screen pb-20">
      
      <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* 1. SLEEK BANNER SLIDER */}
        {banners && banners.length > 0 && (
          <div className="mb-8 relative group">
            <div className="flex overflow-x-auto gap-4 snap-x snap-mandatory scrollbar-hide pb-2">
              {banners.map((banner) => (
                <Link 
                  key={banner.id} 
                  href={banner.link_url || "/products"}
                  className="relative w-full md:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)] shrink-0 h-48 md:h-56 rounded-2xl overflow-hidden snap-start shadow-sm hover:shadow-md transition"
                >
                  <Image 
                    src={banner.image_url} 
                    alt={banner.title} 
                    fill 
                    className="object-cover" 
                  />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 2. Category Strip */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-4 mb-8 shadow-sm">
          <div className="flex items-center gap-4 overflow-x-auto scrollbar-hide">
            <span className="text-sm font-bold text-neutral-400 uppercase tracking-wider shrink-0 flex items-center gap-2">
              <Sprout className="h-4 w-4 text-forest-500" /> Categories:
            </span>
            {categories?.map((category) => (
              <Link 
                key={category.id} 
                href={`/products?category=${category.slug}`} 
                className="whitespace-nowrap rounded-full bg-neutral-50 px-5 py-2 text-sm font-bold text-neutral-700 border border-neutral-200 hover:bg-forest-50 hover:text-forest-700 hover:border-forest-200 transition"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        {/* 3. Products Grid */}
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-neutral-900">Best Selling Wholesale Items</h2>
            <p className="mt-1 text-sm text-neutral-500">Minimum order quantities apply. Request a quote for bulk pricing.</p>
          </div>
          <Link href="/products" className="text-sm font-bold text-forest-600 hover:text-forest-800 flex items-center gap-1">
            View All <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {products?.map((product) => (
            <Link 
              key={product.id} 
              href={`/products/${product.slug}`} 
              className="group flex flex-col overflow-hidden rounded-xl bg-white border border-neutral-200 hover:shadow-lg transition duration-300"
            >
              <div className="relative aspect-square overflow-hidden bg-neutral-50 p-4">
                <Image 
                  src={product.image_url || getFallbackImage(product.name)} 
                  alt={product.name} 
                  fill 
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw" 
                  className="object-contain transition duration-500 group-hover:scale-105" 
                />
                <div className="absolute top-2 left-2 rounded bg-white/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-forest-700 shadow-sm border border-neutral-100">
                  {(product.categories as any)?.name || "Produce"}
                </div>
              </div>
              
              <div className="flex flex-1 flex-col p-4 border-t border-neutral-100">
                <h3 className="font-bold text-neutral-900 group-hover:text-forest-600 transition line-clamp-1">{product.name}</h3>
                <div className="mt-1 flex items-center text-xs text-neutral-500">
                  <MapPin className="mr-1 h-3 w-3" />{product.origin || "India"}
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  <span className="rounded bg-forest-50 border border-forest-100 px-2 py-1 text-[10px] font-bold text-forest-700">
                    MOQ: {product.min_order_quantity} {product.unit}
                  </span>
                </div>
                <div className="mt-auto pt-4">
                  <div className="w-full rounded-lg border-2 border-forest-600 py-2 text-center text-sm font-bold text-forest-700 group-hover:bg-forest-600 group-hover:text-white transition">
                    Request Quote
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </div>
  );
}