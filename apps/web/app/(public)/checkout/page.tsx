"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import Image from "next/image";
import {
  AlertCircle,
  Banknote,
  Building2,
  Check,
  ChevronRight,
  Copy,
  Loader2,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { useLocation } from "@/lib/LocationContext";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=400";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const { currentZone, currentArea } = useLocation();

  const productSlug = searchParams.get("product");
  const quantity = searchParams.get("qty");
  const address = searchParams.get("address") || "";

  const [product, setProduct] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [finalPricePerKg, setFinalPricePerKg] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "BANK">("COD");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!productSlug || !currentZone) {
        setLoading(false);
        return;
      }

      const [prodRes, settingsRes] = await Promise.all([
        supabase
          .from("products")
          .select("*, categories(name)")
          .eq("slug", productSlug)
          .single(),
        supabase.from("business_settings").select("*").limit(1).single(),
      ]);

      const prodData = prodRes.data;
      if (prodData) setProduct(prodData);
      if (settingsRes.data) setSettings(settingsRes.data);

      // Pricing lookup always uses parent city (currentZone)
      let calculatedPrice = Number(prodData?.price || 0);
      if (prodData?.id && currentZone?.id) {
        const { data: locPrice } = await supabase
          .from("product_location_prices")
          .select("price")
          .eq("product_id", prodData.id)
          .eq("zone_id", currentZone.id)
          .single();

        if (locPrice && locPrice.price !== null && locPrice.price !== undefined) {
          calculatedPrice = Number(locPrice.price);
        } else if (currentZone?.extra_rate_per_kg) {
          calculatedPrice = calculatedPrice + Number(currentZone.extra_rate_per_kg);
        }
      }
      setFinalPricePerKg(calculatedPrice);
      setLoading(false);
    };

    fetchData();
  }, [productSlug, currentZone?.id, currentZone?.extra_rate_per_kg, supabase]);

  const handleCopy = async (label: string, value: string) => {
    if (!value || value === "Not set") return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard API may be blocked in non-HTTPS contexts
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
      </div>
    );
  }

  if (!currentZone) {
    return (
      <div className="min-h-screen bg-cream px-4 py-24">
        <div className="mx-auto max-w-md rounded-3xl border border-hairline bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta-50 text-terracotta">
            <MapPin className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-semibold text-forest-900">
            Select delivery city
          </h1>
          <p className="mt-2 text-sm text-muted">
            Choose a serviceable location so we can apply the right wholesale city rate.
          </p>
          <Link
            href="/location"
            className="mt-6 inline-flex rounded-full bg-forest-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-900"
          >
            Choose Location
          </Link>
        </div>
      </div>
    );
  }

  if (!product || !quantity) {
    return (
      <div className="min-h-screen bg-cream px-4 py-24">
        <div className="mx-auto max-w-md rounded-3xl border border-hairline bg-white p-10 text-center shadow-sm">
          <h1 className="font-display text-2xl font-semibold text-forest-900">
            Invalid checkout details
          </h1>
          <p className="mt-2 text-sm text-muted">
            Please select a product and enter your wholesale quantity first.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex rounded-full bg-forest-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-900"
          >
            Browse Catalogue
          </Link>
        </div>
      </div>
    );
  }

  const parsedQty = Number(quantity);
  const unit = product.unit || "kg";
  const totalAmount = parsedQty * finalPricePerKg;
  const deliveryLabel = currentArea
    ? `${currentArea.name}, ${currentZone.zone_name}`
    : currentZone.zone_name;

  const handleConfirmOrder = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push(
        `/auth/login?redirect=${encodeURIComponent(
          `/checkout?product=${product.slug}&qty=${parsedQty}&address=${encodeURIComponent(address)}&zone=${currentZone.id}`
        )}`
      );
      return;
    }

    const fullLocation = `${currentArea ? currentArea.name + ", " : ""}${currentZone.zone_name} - ${address}`;

    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        customer_id: user.id,
        status: "pending",
        delivery_location: fullLocation,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        payment_status: paymentMethod === "COD" ? "COD" : "pending_verification",
      })
      .select()
      .single();

    if (error) {
      setSubmitError("Failed to place order: " + error.message);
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
    const adminWhatsApp =
      settings?.whatsapp_number ||
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
      "919999999999";

    const waMsg =
      paymentMethod === "COD"
        ? `*NEW CASH ON DELIVERY ORDER*\n\n*Order ID:* #${shortId}\n*Payment:* Cash on Delivery\n*Amount:* ₹${totalAmount.toLocaleString("en-IN")}\n*Item:* ${product.name} (${parsedQty} ${unit})\n*Name:* ${user.user_metadata?.full_name || "Customer"}\n*Delivery:* ${fullLocation}\n\n_Hello DPD Agro Enterprises, I have placed a Cash on Delivery order. Please confirm my order and delivery._`
        : `*NEW BANK TRANSFER ORDER*\n\n*Order ID:* #${shortId}\n*Payment:* Bank Transfer\n*Amount:* ₹${totalAmount.toLocaleString("en-IN")}\n*Item:* ${product.name} (${parsedQty} ${unit})\n*Name:* ${user.user_metadata?.full_name || "Customer"}\n*Delivery:* ${fullLocation}\n\n_Hello DPD Agro Enterprises, I have placed an order and will transfer the amount to your bank account. Please share/confirm bank details and I will send the payment screenshot._`;

    window.open(
      `https://wa.me/${adminWhatsApp}?text=${encodeURIComponent(waMsg)}`,
      "_blank"
    );

    router.push("/account");
    setIsSubmitting(false);
  };

  const bankRows = [
    { label: "Bank Name", value: settings?.bank_name || "Not set" },
    { label: "Account Number", value: settings?.account_number || "Not set" },
    { label: "IFSC Code", value: settings?.ifsc_code || "Not set" },
  ];

  return (
    <div className="min-h-screen bg-cream py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex items-center gap-1.5 text-xs font-medium text-muted"
        >
          <Link href="/products" className="transition hover:text-forest-900">
            Products
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <Link
            href={`/products/${product.slug}`}
            className="transition hover:text-forest-900 truncate max-w-[160px]"
          >
            {product.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <span className="font-semibold text-forest-900">Checkout</span>
        </nav>

        <div className="mb-8">
          <span className="text-micro font-semibold text-leaf-600">
            Confirm Wholesale Order
          </span>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-forest-900 sm:text-4xl">
            Checkout
          </h1>
        </div>

        {/* Two-Column Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Order Summary */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-hairline bg-white p-6 shadow-sm sm:p-7">
              <h2 className="font-display text-xl font-semibold text-forest-900 mb-5">
                Order Summary
              </h2>

              <div className="flex items-center gap-4 pb-5 border-b border-hairline">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-hairline bg-gradient-to-br from-[#F7F5F0] to-[#EAE7DF] p-2">
                  <Image
                    src={product.image_url || FALLBACK_IMAGE}
                    alt={product.name}
                    fill
                    className="object-contain p-1.5"
                  />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-leaf-600">
                    {(product.categories as any)?.name || "Exotic Vegetables"}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-forest-900 leading-snug line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-muted">
                    Quantity: {parsedQty} {unit}
                  </p>
                </div>
              </div>

              <div className="space-y-3.5 pt-5 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted shrink-0">Delivering to</span>
                  <span className="font-semibold text-ink text-right">
                    {deliveryLabel}
                  </span>
                </div>
                {address && (
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-muted shrink-0">Address</span>
                    <span className="font-medium text-ink text-right leading-snug">
                      {address}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted">
                    Rate ({currentZone.zone_name})
                  </span>
                  <span className="font-semibold text-forest-900">
                    ₹{finalPricePerKg.toLocaleString("en-IN")} / {unit}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-hairline pt-4 mt-4">
                  <span className="font-semibold text-forest-900">
                    Total Amount
                  </span>
                  <span className="font-display text-2xl font-semibold text-terracotta">
                    ₹{totalAmount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Payment Panel (COD + Bank Transfer ONLY) */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-hairline bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-display text-xl font-semibold text-forest-900">
                Select Payment Method
              </h2>
              <p className="mt-1 text-sm text-muted">
                Choose Cash on Delivery or direct Bank Transfer (NEFT / IMPS).
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("COD")}
                  className={`flex flex-col items-start rounded-2xl border-2 p-5 text-left transition-all ${
                    paymentMethod === "COD"
                      ? "border-forest-600 bg-forest-50 shadow-sm"
                      : "border-hairline bg-cream/50 hover:border-forest-200"
                  }`}
                >
                  <div className="flex w-full items-center justify-between mb-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        paymentMethod === "COD"
                          ? "bg-forest-900 text-lime"
                          : "bg-white border border-hairline text-muted"
                      }`}
                    >
                      <Banknote className="h-5 w-5" />
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        paymentMethod === "COD"
                          ? "border-forest-600 bg-forest-600 text-white"
                          : "border-neutral-300 bg-white"
                      }`}
                    >
                      {paymentMethod === "COD" && <Check className="h-3 w-3" />}
                    </span>
                  </div>
                  <span className="font-semibold text-forest-900">
                    Cash on Delivery
                  </span>
                  <span className="mt-0.5 text-xs text-muted">
                    Pay cash when your wholesale lot arrives.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("BANK")}
                  className={`flex flex-col items-start rounded-2xl border-2 p-5 text-left transition-all ${
                    paymentMethod === "BANK"
                      ? "border-forest-600 bg-forest-50 shadow-sm"
                      : "border-hairline bg-cream/50 hover:border-forest-200"
                  }`}
                >
                  <div className="flex w-full items-center justify-between mb-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        paymentMethod === "BANK"
                          ? "bg-forest-900 text-lime"
                          : "bg-white border border-hairline text-muted"
                      }`}
                    >
                      <Building2 className="h-5 w-5" />
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        paymentMethod === "BANK"
                          ? "border-forest-600 bg-forest-600 text-white"
                          : "border-neutral-300 bg-white"
                      }`}
                    >
                      {paymentMethod === "BANK" && <Check className="h-3 w-3" />}
                    </span>
                  </div>
                  <span className="font-semibold text-forest-900">
                    Bank Transfer
                  </span>
                  <span className="mt-0.5 text-xs text-muted">
                    Pay directly via NEFT / IMPS transfer.
                  </span>
                </button>
              </div>

              {paymentMethod === "BANK" && (
                <div className="mt-6 rounded-2xl border border-hairline bg-cream p-5">
                  <h3 className="text-micro font-semibold text-forest-900 mb-3">
                    Bank Transfer Details
                  </h3>
                  <div className="divide-y divide-hairline rounded-xl border border-hairline bg-white">
                    {bankRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                      >
                        <div>
                          <span className="block text-[11px] font-medium text-muted">
                            {row.label}
                          </span>
                          <span className="font-semibold text-ink">
                            {row.value}
                          </span>
                        </div>
                        {row.value !== "Not set" && (
                          <button
                            type="button"
                            onClick={() => handleCopy(row.label, row.value)}
                            className="inline-flex items-center gap-1 rounded-full border border-hairline bg-cream px-2.5 py-1 text-[11px] font-semibold text-forest-900 transition hover:bg-forest-50"
                          >
                            {copiedField === row.label ? (
                              <>
                                <Check className="h-3 w-3 text-leaf-600" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    ))}
                    <div className="flex items-center justify-between px-4 py-3 text-sm bg-forest-50/60">
                      <span className="font-medium text-forest-900">
                        Amount to Transfer
                      </span>
                      <span className="font-display text-lg font-semibold text-terracotta">
                        ₹{totalAmount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-forest-100 bg-forest-50 p-4">
                <ShieldCheck className="h-5 w-5 text-forest-600 shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed text-forest-900">
                  {paymentMethod === "COD"
                    ? "Clicking below saves your order and opens WhatsApp with your full order summary so our team can confirm delivery."
                    : "Transfer the amount using the bank details above, then click below. Your order will be recorded as pending verification and WhatsApp will open so you can share your payment screenshot."}
                </p>
              </div>

              {submitError && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleConfirmOrder}
                disabled={isSubmitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-forest-600 px-6 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-forest-900 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <MessageCircle className="h-5 w-5" />
                )}
                <span>
                  {isSubmitting
                    ? "Placing Order..."
                    : "Place Order & Chat on WhatsApp"}
                </span>
              </button>
            </div>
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
        <div className="min-h-screen bg-cream flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
