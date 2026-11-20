"use client";

import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronRight, MessageCircle, Loader2, LocateFixed, ShieldCheck, Truck, Clock, BadgeCheck } from "lucide-react";

function getFallbackImage(name: string) {
  const n = name.toLowerCase();
  if (n.includes("capsicum") || n.includes("pepper")) return "https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&q=80&w=800";
  if (n.includes("broccoli")) return "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&q=80&w=800";
  return "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=800";
}

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const supabase = createClient();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [quantity, setQuantity] = useState("");
  const [location, setLocation] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      const { data, error } = await supabase
        .from("products")
        .select(`id, name, slug, description, is_available, image_url, categories ( name, slug )`)
        .eq("slug", slug)
        .single();

      if (!error && data) {
        setProduct(data);
      }
      setLoading(false);
    };
    if (slug) fetchProduct();
  }, [slug, supabase]);

  const handleGetLocation = () => {
    if (!navigator.geolocation) { alert("Geolocation is not supported by your browser."); return; }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&zoom=18&addressdetails=1`, { headers: { "User-Agent": "DPDAgroFresh/1.0" } });
          if (response.ok) {
            const data = await response.json();
            setLocation(data.display_name || `${latitude}, ${longitude}`);
          } else { setLocation(`${latitude}, ${longitude}`); }
        } catch { setLocation(`${latitude}, ${longitude}`); } finally { setIsLocating(false); }
      },
      () => { alert("Unable to retrieve location."); setIsLocating(false); },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-forest-600" /></div>;
  if (!product) return <div className="p-10 text-center text-red-500">Product not found.</div>;

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999";
  const message = `Hello DPD Agro Fresh, I would like to place a bulk order:\n\n*Product:* ${product.name}\n*Quantity:* ${quantity} kg/box\n*Delivery Location:* ${location}\n\nPlease confirm the final price and availability.`;
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <div className="bg-white min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <nav className="flex items-center text-sm text-neutral-500 mb-8 overflow-x-auto whitespace-nowrap pb-2">
          <Link href="/" className="hover:text-forest-600">Home</Link>
          <ChevronRight className="h-4 w-4 mx-2 shrink-0" />
          <Link href="/products" className="hover:text-forest-600">Products</Link>
          <ChevronRight className="h-4 w-4 mx-2 shrink-0" />
          <span className="text-neutral-900 font-medium truncate">{product.name}</span>
        </nav>

        {/* Trust Badges */}
        <div className="hidden md:flex justify-between items-center bg-neutral-50 rounded-2xl p-6 mb-10 border border-neutral-100">
          <div className="flex flex-col items-center text-center">
            <div className="bg-white p-3 rounded-full mb-2 shadow-sm"><ShieldCheck className="h-6 w-6 text-forest-600" /></div>
            <p className="font-bold text-sm text-neutral-800">Quality Products</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="bg-white p-3 rounded-full mb-2 shadow-sm"><Truck className="h-6 w-6 text-forest-600" /></div>
            <p className="font-bold text-sm text-neutral-800">Bulk Supply</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="bg-white p-3 rounded-full mb-2 shadow-sm"><Clock className="h-6 w-6 text-forest-600" /></div>
            <p className="font-bold text-sm text-neutral-800">On Time</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="bg-white p-3 rounded-full mb-2 shadow-sm"><BadgeCheck className="h-6 w-6 text-forest-600" /></div>
            <p className="font-bold text-sm text-neutral-800">Best Rates</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
          
          {/* Image */}
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-neutral-50 border border-neutral-200">
            <Image src={product.image_url || getFallbackImage(product.name)} alt={product.name} fill priority className="object-cover" />
            {!product.is_available && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                <span className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold tracking-wide uppercase">Out of Stock</span>
              </div>
            )}
          </div>

          {/* Details & Form */}
          <div className="flex flex-col">
            <Link href={`/products?category=${(product.categories as any)?.slug}`} className="text-xs font-bold uppercase tracking-wider text-leaf-600 hover:text-leaf-700 mb-2">
              {(product.categories as any)?.name || "Produce"}
            </Link>
            <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900">{product.name}</h1>
            
            {/* MOVED DESCRIPTION HERE */}
            <div className="mt-6 text-neutral-700 leading-relaxed text-base whitespace-pre-line border-l-4 border-forest-500 pl-4 bg-neutral-50 py-4 rounded-r-lg">
              {product.description || "Premium quality wholesale produce, sourced directly from trusted farms and suppliers."}
            </div>

            {/* Order Form */}
            <div className="mt-8 bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
              <h2 className="text-lg font-bold text-neutral-900 mb-4">Place Bulk Order</h2>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Required Quantity</label>
                  <input type="text" placeholder="e.g. 500 kg, 10 boxes" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Delivery Location / City <span className="text-red-500">*</span></label>
                  <div className="flex gap-2">
                    <input type="text" placeholder="e.g. Shop Name, Street, City" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none" required />
                    <button type="button" onClick={handleGetLocation} disabled={isLocating} className="md:hidden shrink-0 flex items-center justify-center gap-2 rounded-lg bg-white border border-neutral-300 px-4 py-2 text-sm font-semibold text-forest-700 hover:bg-forest-50 transition disabled:opacity-50">
                      {isLocating ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">Please verify and add specific details for accurate delivery.</p>
                </div>
              </div>
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer" onClick={(e) => { if (!location || !quantity) { e.preventDefault(); alert("Please fill in quantity and location."); } }} className={`w-full flex items-center justify-center gap-2 rounded-xl py-4 text-center text-lg font-bold text-white transition shadow-md ${location && quantity ? "bg-[#25D366] hover:bg-[#20bd5a] shadow-[#25D366]/20" : "bg-neutral-400 cursor-not-allowed"}`}>
                <MessageCircle className="h-6 w-6" /> Order on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}