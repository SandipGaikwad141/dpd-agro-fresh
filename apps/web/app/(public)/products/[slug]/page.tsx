"use client";

import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronRight, MapPin, Package, ShieldCheck, Scale, MessageCircle, Loader2, LocateFixed } from "lucide-react";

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
  
  // State for Order Form
  const [quantity, setQuantity] = useState("");
  const [location, setLocation] = useState("");
  
  // State for Geolocation
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      const { data, error } = await supabase
        .from("products")
        .select(`
          id, name, slug, description, grade, origin, packaging, min_order_quantity, unit, is_available, image_url,
          categories ( name, slug )
        `)
        .eq("slug", slug)
        .single();

      if (!error && data) {
        setProduct(data);
        setQuantity(data.min_order_quantity.toString());
      }
      setLoading(false);
    };

    if (slug) fetchProduct();
  }, [slug, supabase]);

  // Handle "Use My Current Location" Button
    const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // We can ask Nominatim for a more specific zoom level (18 is building level)
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&zoom=18&addressdetails=1`,
            { headers: { "User-Agent": "DPDAgroFresh/1.0 (contact@yourdomain.com)" } }
          );
          
          if (response.ok) {
            const data = await response.json();
            if (data.display_name) {
              setLocation(data.display_name);
            } else {
              setLocation(`${latitude}, ${longitude}`);
            }
          } else {
            setLocation(`${latitude}, ${longitude}`);
          }
        } catch (error) {
          console.error("Geocoding error:", error);
          setLocation(`${latitude}, ${longitude}`);
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("Location error:", error);
        // Give a more specific error message
        let errorMsg = "Unable to retrieve your location. ";
        if (error.code === 1) errorMsg += "Permission denied.";
        else if (error.code === 2) errorMsg += "Position unavailable.";
        else if (error.code === 3) errorMsg += "Request timed out.";
        alert(errorMsg + " Please check your browser permissions or type the location manually.");
        setIsLocating(false);
      },
      // These options force the browser to try and get the most accurate reading possible
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
      </div>
    );
  }

  if (!product) {
    return <div className="p-10 text-center text-red-500">Product not found.</div>;
  }

  // Setup WhatsApp Link
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999";
  const message = `Hello DPD Agro Fresh, I would like to place a bulk order:\n\n*Product:* ${product.name}\n*Quantity:* ${quantity} ${product.unit}\n*Delivery Location:* ${location}\n\nPlease confirm the final price and availability.`;
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <div className="bg-neutral-50 min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumbs */}
        <nav className="flex items-center text-sm text-neutral-500 mb-8 overflow-x-auto whitespace-nowrap pb-2">
          <Link href="/" className="hover:text-forest-600">Home</Link>
          <ChevronRight className="h-4 w-4 mx-2 shrink-0" />
          <Link href="/products" className="hover:text-forest-600">Products</Link>
          <ChevronRight className="h-4 w-4 mx-2 shrink-0" />
          <span className="text-neutral-900 font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          
          {/* Product Image */}
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-white border border-neutral-200">
            <Image
              src={product.image_url || getFallbackImage(product.name)}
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

            {/* ORDER FORM & WHATSAPP BUTTON */}
            <div className="mt-8 bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
              <h2 className="text-lg font-bold text-neutral-900 mb-4">Place Bulk Order</h2>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Required Quantity ({product.unit})
                  </label>
                  <input 
                    type="number" 
                    min={product.min_order_quantity}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-neutral-900 focus:border-forest-500 focus:outline-none"
                  />
                  <p className="text-xs text-neutral-500 mt-1">Minimum: {product.min_order_quantity} {product.unit}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Delivery Location / City
                  </label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g. Pune, Maharashtra"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 text-neutral-900 focus:border-forest-500 focus:outline-none"
                    />
                    <button 
                      type="button"
                      onClick={handleGetLocation}
                      disabled={isLocating}
                      className="shrink-0 flex items-center justify-center gap-2 rounded-lg bg-forest-50 px-4 py-2 text-sm font-semibold text-forest-700 hover:bg-forest-100 transition disabled:opacity-50"
                    >
                      {isLocating ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <LocateFixed className="h-4 w-4" />
                      )}
                      <span className="hidden sm:inline">Locate Me</span>
                    </button>
                  </div>
                </div>
              </div>

              <a 
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full flex items-center justify-center gap-2 rounded-xl py-4 text-center text-lg font-bold text-white transition shadow-md ${
                  location && quantity 
                  ? "bg-[#25D366] hover:bg-[#20bd5a] shadow-[#25D366]/20" 
                  : "bg-neutral-400 cursor-not-allowed"
                }`}
                onClick={(e) => {
                  if (!location || !quantity) {
                    e.preventDefault();
                    alert("Please enter quantity and delivery location.");
                  }
                }}
              >
                <MessageCircle className="h-6 w-6" />
                Order on WhatsApp
              </a>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}