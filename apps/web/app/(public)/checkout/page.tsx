"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Loader2, MessageCircle, Banknote, ShieldCheck } from "lucide-react";
import { useLocation } from "@/lib/LocationContext";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const supabase = createClient();
  const { currentZone } = useLocation();

  const productSlug = searchParams.get("product");
  const quantity = searchParams.get("qty");
  const address = searchParams.get("address");

  const [product, setProduct] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [finalPricePerKg, setFinalPricePerKg] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!productSlug || !currentZone) {
        setLoading(false);
        return;
      }

      const { data: prodData } = await supabase
        .from("products")
        .select("*, categories(name)")
        .eq("slug", productSlug)
        .single();
      if (prodData) setProduct(prodData);

      let calculatedPrice = prodData?.price || 0;
      if (prodData?.id && currentZone?.id) {
        const { data: locPrice } = await supabase
          .from("product_location_prices")
          .select("price")
          .eq("product_id", prodData.id)
          .eq("zone_id", currentZone.id)
          .single();
        if (locPrice) calculatedPrice = locPrice.price;
        else if (currentZone?.extra_rate_per_kg) calculatedPrice = calculatedPrice + currentZone.extra_rate_per_kg;
      }
      setFinalPricePerKg(calculatedPrice);

      const { data: settingsData } = await supabase
        .from("business_settings")
        .select("*")
        .limit(1)
        .single();
      if (settingsData) setSettings(settingsData);

      setLoading(false);
    };
    fetchData();
  }, [productSlug, currentZone?.id, supabase]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
      </div>
    );
  }

  if (!currentZone) {
    return (
      <div className="p-10 text-center text-red-500">
        Please select a delivery location from the top menu.
        <Link href="/products" className="underline block mt-2">Go back</Link>
      </div>
    );
  }

  if (!product || !quantity) {
    return (
      <div className="p-10 text-center text-red-500">
        Invalid Checkout Data.
        <Link href="/products" className="underline block mt-2">Go back</Link>
      </div>
    );
  }

  const parsedQty = Number(quantity);
  const totalAmount = parsedQty * finalPricePerKg;

  const handleConfirmOrder = async () => {
    setIsSubmitting(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/auth/login");
      return;
    }

    const fullLocation = `${currentZone.zone_name} - ${address}`;

    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        customer_id: user.id,
        status: "pending",
        delivery_location: fullLocation,
        total_amount: totalAmount,
        payment_method: "COD",
        payment_status: "COD",
      })
      .select()
      .single();

    if (error) {
      alert("Failed to place order: " + error.message);
      setIsSubmitting(false);
      return;
    }

    await supabase.from("order_items").insert({
      order_id: order.id,
      product_id: product.id,
      quantity: parsedQty,
      unit_price: finalPricePerKg,
      total_price: totalAmount,
    });

    const shortId = order.id.split("-")[0].toUpperCase();
    const adminWhatsApp = settings?.whatsapp_number || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999";

    const waMsg = `*NEW CASH ON DELIVERY ORDER*\n\n*Order ID:* #${shortId}\n*Payment:* Cash on Delivery\n*Amount:* ₹${totalAmount.toLocaleString()}\n*Item:* ${product.name} (${parsedQty} ${product.unit})\n*Name:* ${user.user_metadata?.full_name || "Customer"}\n*Delivery:* ${fullLocation}\n\n_Hello DPD Agro Enterprises, I have placed a Cash on Delivery order. Please confirm my order and delivery._`;

    window.open(`https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(waMsg)}`, "_blank");

    router.push("/account");
    setIsSubmitting(false);
  };

  return (
    <div className="bg-neutral-50 min-h-screen py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center text-sm text-neutral-500 mb-8">
          <Link href="/products" className="hover:text-forest-600">Products</Link>
          <ChevronRight className="h-4 w-4 mx-2" />
          <span className="text-neutral-900 font-medium">Checkout</span>
        </nav>

        <div className="bg-white rounded-3xl shadow-xl border border-neutral-200 overflow-hidden flex flex-col md:flex-row">
          {/* LEFT: Order Summary */}
          <div className="md:w-2/5 bg-neutral-50 p-8 border-r border-neutral-200">
            <h2 className="text-xl font-bold text-neutral-900 mb-6">Order Summary</h2>

            <div className="flex gap-4 mb-6">
              <div className="w-20 h-20 relative bg-white rounded-lg border border-neutral-200 p-1 shrink-0">
                <Image src={product.image_url} alt={product.name} fill className="object-contain p-1" />
              </div>
              <div>
                <h3 className="font-bold text-neutral-900">{product.name}</h3>
                <p className="text-sm text-neutral-500">{parsedQty} {product.unit}</p>
                <p className="text-xs text-forest-600 font-medium mt-1">{(product.categories as any)?.name}</p>
              </div>
            </div>

            <div className="space-y-3 text-sm border-t border-neutral-200 pt-4">
              <div className="flex justify-between text-neutral-600">
                <span>Delivering to:</span>
                <span className="font-semibold text-right max-w-[150px] truncate">{currentZone.zone_name}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Address:</span>
                <span className="font-semibold text-right max-w-[150px] truncate">{address}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Rate for {currentZone.zone_name}:</span>
                <span className="font-bold text-forest-700">₹{finalPricePerKg} / {product.unit}</span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-3 mt-3">
                <span className="font-bold text-neutral-900 text-base">Total Amount:</span>
                <span className="font-extrabold text-forest-700 text-xl">₹{totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* RIGHT: COD Only */}
          <div className="md:w-3/5 p-8 flex flex-col justify-center">
            <h2 className="text-xl font-bold text-neutral-900 mb-6">Payment Method</h2>

            <div className="p-5 rounded-xl border-2 border-forest-600 bg-forest-50 mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-white p-2 rounded-lg shadow-sm">
                  <Banknote className="h-6 w-6 text-forest-700" />
                </div>
                <div>
                  <span className="font-bold text-neutral-900 block text-lg">Cash on Delivery</span>
                  <span className="text-sm text-neutral-600">Pay in cash when your order is delivered</span>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 mb-8 flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800 font-medium">
                Clicking the button below will save your order and take you to WhatsApp to directly chat with our team and confirm your delivery details.
              </p>
            </div>

            <button
              onClick={handleConfirmOrder}
              disabled={isSubmitting}
              className="w-full py-4 rounded-xl bg-forest-600 text-white font-bold text-lg hover:bg-forest-700 transition shadow-lg flex items-center justify-center gap-2"
            >
              {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <MessageCircle className="h-6 w-6" />}
              {isSubmitting ? "Placing Order..." : "Place Order & Chat on WhatsApp"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}