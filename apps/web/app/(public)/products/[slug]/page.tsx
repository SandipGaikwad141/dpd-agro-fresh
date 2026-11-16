import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ChevronRight, MapPin, Package, ShieldCheck, Scale, MessageCircle } from "lucide-react";

// Same helper function
function getProductImage(name: string) {
  const n = name.toLowerCase();
  if (n.includes("capsicum") || n.includes("pepper")) return "https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&q=80&w=800";
  if (n.includes("broccoli")) return "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&q=80&w=800";
  if (n.includes("mango")) return "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=800";
  if (n.includes("apple")) return "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=800";
  if (n.includes("pulse") || n.includes("grain") || n.includes("dal")) return "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=800";
  return "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=800";
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  // Fetch the specific product
  const { data: product, error } = await supabase
    .from("products")
    .select(`
      id, name, slug, description, grade, origin, packaging, min_order_quantity, unit, is_available,
      categories ( name, slug )
    `)
    .eq("slug", slug)
    .single();

  if (error || !product) {
    notFound(); // Shows the Next.js 404 page
  }

  // Setup WhatsApp link (using a placeholder number for now)
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999";
  const whatsappMessage = encodeURIComponent(`Hello DPD Agro Fresh, I am interested in bulk purchasing ${product.name}. Could you please provide a quotation?`);
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <div className="bg-neutral-50 min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumbs */}
        <nav className="flex items-center text-sm text-neutral-500 mb-8">
          <Link href="/" className="hover:text-forest-600">Home</Link>
          <ChevronRight className="h-4 w-4 mx-2" />
          <Link href="/products" className="hover:text-forest-600">Products</Link>
          <ChevronRight className="h-4 w-4 mx-2" />
          <span className="text-neutral-900 font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          
          {/* Product Image */}
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-white border border-neutral-200">
            <Image
              src={getProductImage(product.name)}
              alt={product.name}
              fill
              priority
              className="object-cover"
            />
            {!product.is_available && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                <span className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold tracking-wide uppercase">Out of Stock</span>
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="flex flex-col">
            <div className="mb-2">
              <Link href={`/products?category=${(product.categories as any)?.slug}`} className="text-xs font-bold uppercase tracking-wider text-leaf-600 hover:text-leaf-700">
                {(product.categories as any)?.name || "Produce"}
              </Link>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900">{product.name}</h1>
            
            <p className="mt-4 text-neutral-600 leading-relaxed text-lg">
              {product.description || "Premium quality wholesale produce, sourced directly from trusted farms and suppliers."}
            </p>

            {/* Specifications Grid */}
            <div className="mt-8 grid grid-cols-2 gap-4 border-y border-neutral-200 py-6">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-forest-500 mt-0.5" />
                <div>
                  <p className="text-xs text-neutral-500 uppercase tracking-wide font-medium">Origin</p>
                  <p className="font-semibold text-neutral-900">{product.origin || "India"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-forest-500 mt-0.5" />
                <div>
                  <p className="text-xs text-neutral-500 uppercase tracking-wide font-medium">Grade</p>
                  <p className="font-semibold text-neutral-900">{product.grade || "Standard"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Package className="h-5 w-5 text-forest-500 mt-0.5" />
                <div>
                  <p className="text-xs text-neutral-500 uppercase tracking-wide font-medium">Packaging</p>
                  <p className="font-semibold text-neutral-900">{product.packaging || "Bulk"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Scale className="h-5 w-5 text-forest-500 mt-0.5" />
                <div>
                  <p className="text-xs text-neutral-500 uppercase tracking-wide font-medium">Min. Order (MOQ)</p>
                  <p className="font-semibold text-neutral-900">{product.min_order_quantity} {product.unit}</p>
                </div>
              </div>
            </div>

            {/* Call to Actions */}
            <div className="mt-8 space-y-4">
              <button className="w-full rounded-xl bg-forest-600 py-4 text-center text-lg font-bold text-white transition hover:bg-forest-700 shadow-md shadow-forest-600/20">
                Request Bulk Quotation
              </button>
              
              <a 
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#25D366] py-4 text-center text-lg font-bold text-white transition hover:bg-[#20bd5a] shadow-md shadow-[#25D366]/20"
              >
                <MessageCircle className="h-6 w-6" />
                Enquire via WhatsApp
              </a>
            </div>

            <p className="mt-6 text-sm text-center text-neutral-500">
              Prices are negotiated based on volume. Contact us for a custom quote.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}