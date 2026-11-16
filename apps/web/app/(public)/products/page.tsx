import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { MapPin, Search, SlidersHorizontal } from "lucide-react";

function getFallbackImage(name: string) {
  const n = name.toLowerCase();
  if (n.includes("capsicum") || n.includes("pepper")) return "https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&q=80&w=400";
  if (n.includes("broccoli")) return "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&q=80&w=400";
  if (n.includes("mango")) return "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=400";
  if (n.includes("pulse") || n.includes("grain") || n.includes("dal")) return "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400";
  return "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=400";
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ category?: string; search?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();

  const { data: categories } = await supabase.from("categories").select("id, name, slug").order("name");

  let query = supabase
    .from("products")
    .select(`id, name, slug, packaging, min_order_quantity, unit, origin, image_url, categories ( name, slug )`)
    .eq("is_available", true);

  if (params.category) query = query.eq("categories.slug", params.category);
  if (params.search) query = query.ilike("name", `%${params.search}%`);

  const { data: products } = await query;

  return (
    <div className="bg-neutral-50 min-h-screen py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-forest-700">Wholesale Catalogue</h1>
          <p className="mt-2 text-neutral-600">Browse our full range of fresh produce and pulses.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="w-full lg:w-64 shrink-0">
            <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm sticky top-24">
              <div className="flex items-center gap-2 mb-4 font-semibold text-neutral-900 border-b border-neutral-100 pb-3"><SlidersHorizontal className="h-4 w-4" /> Categories</div>
              <div className="space-y-1">
                <Link href="/products" className={`block rounded-lg px-3 py-2 text-sm transition ${!params.category ? 'bg-forest-50 text-forest-700 font-medium' : 'text-neutral-600 hover:bg-neutral-50'}`}>All Products</Link>
                {categories?.map((cat) => (
                  <Link key={cat.id} href={`/products?category=${cat.slug}`} className={`block rounded-lg px-3 py-2 text-sm transition ${params.category === cat.slug ? 'bg-forest-50 text-forest-700 font-medium' : 'text-neutral-600 hover:bg-neutral-50'}`}>{cat.name}</Link>
                ))}
              </div>
            </div>
          </aside>

          <div className="flex-1">
            <form className="mb-6 flex gap-2">
              {params.category && <input type="hidden" name="category" value={params.category} />}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
                <input type="text" name="search" defaultValue={params.search} placeholder="Search products..." className="w-full rounded-lg border border-neutral-300 py-2.5 pl-10 pr-4 focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20" />
              </div>
              <button type="submit" className="rounded-lg bg-forest-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-700 transition">Search</button>
            </form>

            {!products || products.length === 0 ? (
              <div className="rounded-xl border border-neutral-200 bg-white p-12 text-center">
                <h3 className="text-lg font-medium text-neutral-900">No products found</h3>
                <Link href="/products" className="mt-6 inline-block text-sm font-medium text-forest-600 hover:text-forest-800">Clear all filters</Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <Link key={product.id} href={`/products/${product.slug}`} className="group flex flex-col overflow-hidden rounded-xl bg-white border border-neutral-200 hover:shadow-lg transition duration-300">
                    <div className="relative aspect-square overflow-hidden bg-neutral-100">
                      <Image src={product.image_url || getFallbackImage(product.name)} alt={product.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}