"use client";

import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronRight, MapPin, Package, ShieldCheck, Scale, Loader2, AlertCircle } from "lucide-react";
import { useLocation } from "@/lib/LocationContext";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const router = useRouter();
  const supabase = createClient();
  const { currentZone } = useLocation();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState("");
  const [addressDetails, setAddressDetails] = useState("");

    useEffect(() => {
    const fetchData = async () => {
      // 1. Fetch Product Base Details
      const { data: prodData } = await supabase
        .from("products")
        .select(`id, name, slug, description, grade, origin, packaging, min_order_quantity, unit, price, image_url, categories ( name )`)
        .eq("slug", slug)
        .single();

      if (prodData) {
        // 2. Fetch Location-Specific Price
        if (currentZone) {
          const { data: locPrice } = await supabase
            .from("product_location_prices")
            .select("price")
            .eq("product_id", prodData.id)
            .eq("zone_id", currentZone.id)
            .single();

          // If a custom price exists for this zone, override the base price
          if (locPrice) {
            prodData.price = locPrice.price;
          }
        }

        // 3. Set State
        setProduct(prodData);
        setQuantity(prodData.min_order_quantity.toString());
      }
      setLoading(false);
    };

    if (slug) fetchData();
    
  // IMPORTANT: Added currentZone?.id to the dependency array
  }, [slug, supabase, currentZone?.id]);

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-forest-600" /></div>;
  if (!product) return <div className="p-10 text-center text-red-500">Product not found.</div>;

  const minQty = product.min_order_quantity || 100;
  const isQuantityValid = Number(quantity) >= minQty;
  const finalRatePerKg = (product.price || 0) + (currentZone?.extra_rate_per_kg || 0);
  const totalAmount = isQuantityValid ? (Number(quantity) * finalRatePerKg) : 0;
  const isFormValid = isQuantityValid && addressDetails && currentZone;

  const handleProceed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    // Check if user is logged in
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      alert("Please login or register first to place an order.");
      router.push(`/auth/login?redirect=/products/${slug}`);
      return;
    }

    // Redirect to checkout page with URL parameters
    router.push(`/checkout?product=${product.slug}&qty=${quantity}&address=${encodeURIComponent(addressDetails)}&zone=${currentZone.id}`);
  };

  return (
    <div className="bg-white min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <nav className="flex items-center text-sm text-neutral-500 mb-8">
          <Link href="/" className="hover:text-forest-600">Home</Link>
          <ChevronRight className="h-4 w-4 mx-2" />
          <Link href="/products" className="hover:text-forest-600">Products</Link>
          <ChevronRight className="h-4 w-4 mx-2" />
          <span className="text-neutral-900 font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-white border border-neutral-200">
            <Image src={product.image_url} alt={product.name} fill priority className="object-cover" />
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-leaf-600 mb-2">{(product.categories as any)?.name}</span>
            <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900">{product.name}</h1>
            
            <p className="text-neutral-600 leading-relaxed text-sm mt-4 mb-6">
              {product.description || "Premium quality wholesale produce."}
            </p>

            <div className="bg-neutral-50 p-6 rounded-2xl border border-neutral-200">
              <h2 className="text-lg font-bold text-neutral-900 mb-4">Order Details</h2>
              
              <form onSubmit={handleProceed} className="space-y-5">
                
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Quantity ({product.unit}) * (Min: {minQty})</label>
                  <input 
                    type="number" 
                    min={minQty}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className={`w-full rounded-lg border px-4 py-2.5 focus:outline-none ${!isQuantityValid ? "border-red-500" : "border-neutral-300"}`}
                  />
                  {!isQuantityValid && quantity && (
                    <p className="text-xs text-red-500 font-bold mt-1.5 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> Minimum order is {minQty} {product.unit}.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Exact Address *</label>
                  <input 
                    type="text" 
                    placeholder="Shop name, street, landmark..."
                    value={addressDetails}
                    onChange={(e) => setAddressDetails(e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none"
                    required
                  />
                </div>

                {isQuantityValid && currentZone && (
                  <div className="bg-white border border-neutral-200 p-4 rounded-xl space-y-3 mt-4">
                    <div className="flex justify-between items-center text-sm text-neutral-600">
                      <span>Rate for {currentZone.zone_name}:</span>
                      <span className="font-bold text-lg text-forest-700">₹{finalRatePerKg} / {product.unit}</span>
                    </div>
                    <div className="flex justify-between items-center border-t border-neutral-200 pt-3 mt-1">
                      <span className="font-bold text-neutral-900 text-lg">Total Amount:</span>
                      <span className="text-2xl font-extrabold text-forest-800">₹{totalAmount.toLocaleString()}</span>
                    </div>
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={!isFormValid}
                  className={`w-full py-4 rounded-xl font-bold text-lg text-white transition shadow-md ${isFormValid ? 'bg-forest-600 hover:bg-forest-700' : 'bg-neutral-400 cursor-not-allowed'}`}
                >
                  Proceed to Checkout
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}