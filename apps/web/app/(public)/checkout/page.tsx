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
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  getLocalizedProductCopy,
  getProductPrimaryImage,
} from "@/lib/products/media";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const { currentZone, currentArea } = useLocation();
  const { language, t } = useLanguage();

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
          .select("*, categories(name, slug)")
          .eq("slug", productSlug)
          .single(),
        supabase.from("business_settings").select("*").limit(1).single(),
      ]);

      const prodData = prodRes.data;
      if (prodData) setProduct(prodData);
      if (settingsRes.data) setSettings(settingsRes.data);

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
      // Ignore clipboard failures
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
        <div className="mx-auto max-w-md rounded-2xl border border-hairline bg-white p-10 text-center shadow-sm">
          <MapPin className="mx-auto h-10 w-10 text-terracotta" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-forest-900">
            {t("selectCity")}
          </h1>
          <Link
            href="/location"
            className="mt-6 inline-flex rounded-full bg-forest-600 px-6 py-3 text-sm font-semibold text-white"
          >
            {t("selectLocationBtn")}
          </Link>
        </div>
      </div>
    );
  }

  if (!product || !quantity) {
    return (
      <div className="min-h-screen bg-cream px-4 py-24">
        <div className="mx-auto max-w-md rounded-2xl border border-hairline bg-white p-10 text-center shadow-sm">
          <h1 className="font-display text-2xl font-semibold text-forest-900">
            {t("productNotFound")}
          </h1>
          <Link
            href="/products"
            className="mt-6 inline-flex rounded-full bg-forest-600 px-6 py-3 text-sm font-semibold text-white"
          >
            {t("backToCatalogue")}
          </Link>
        </div>
      </div>
    );
  }

  const localized = getLocalizedProductCopy(product, language);
  const parsedQty = Number(quantity);
  const unit = product.unit || "kg";
  const totalAmount = parsedQty * finalPricePerKg;
  const deliveryLabel =
    currentArea && currentArea.name !== currentZone.zone_name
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
          `/checkout?product=${product.slug}&qty=${parsedQty}&address=${encodeURIComponent(
            address
          )}&zone=${currentZone.id}`
        )}`
      );
      return;
    }

    const fullLocation = `${
      currentArea && currentArea.name !== currentZone.zone_name
        ? currentArea.name + ", "
        : ""
    }${currentZone.zone_name} - ${address}`;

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
    { label: t("bankNameLabel"), value: settings?.bank_name || "Not set" },
    { label: t("accountNumberLabel"), value: settings?.account_number || "Not set" },
    { label: t("ifscLabel"), value: settings?.ifsc_code || "Not set" },
  ];

  return (
    <div className="min-h-screen bg-cream py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <nav className="mb-6 flex items-center gap-1.5 text-xs font-medium text-muted">
          <Link href="/products" className="hover:text-forest-900">
            {t("products")}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <Link
            href={`/products/${product.slug}`}
            className="hover:text-forest-900 truncate max-w-[160px]"
          >
            {localized.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <span className="font-semibold text-forest-900">
            {t("checkoutTitle")}
          </span>
        </nav>

        <h1 className="mb-8 font-display text-3xl font-semibold text-forest-900 sm:text-4xl">
          {t("checkoutTitle")}
        </h1>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Summary */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-hairline bg-white p-6 shadow-sm">
              <h2 className="font-display text-xl font-semibold text-forest-900 mb-5">
                {t("orderSummary")}
              </h2>

              <div className="flex items-center gap-4 pb-5 border-b border-hairline">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F5F2EB]">
                  <Image
                    src={getProductPrimaryImage(product)}
                    alt={localized.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold text-forest-900 leading-snug">
                    {localized.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-muted">
                    {t("quantityLabel")}: {parsedQty} {unit}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-5 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-muted shrink-0">{t("deliveringTo")}</span>
                  <span className="font-semibold text-ink text-right">
                    {deliveryLabel}
                  </span>
                </div>
                {address && (
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-muted shrink-0">{t("addressShort")}</span>
                    <span className="font-medium text-ink text-right">
                      {address}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted">
                    {t("rateFor")} {currentZone.zone_name}
                  </span>
                  <span className="font-semibold text-forest-900">
                    ₹{finalPricePerKg.toLocaleString("en-IN")} / {unit}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-hairline pt-4 mt-4">
                  <span className="font-semibold text-forest-900">
                    {t("totalAmount")}
                  </span>
                  <span className="font-display text-2xl font-semibold text-terracotta">
                    ₹{totalAmount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Payment */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-hairline bg-white p-6 shadow-sm sm:p-7">
              <h2 className="font-display text-xl font-semibold text-forest-900">
                {t("selectPayment")}
              </h2>
              <p className="mt-1 text-sm text-muted">{t("selectPaymentSub")}</p>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("COD")}
                  className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                    paymentMethod === "COD"
                      ? "border-forest-600 bg-forest-50"
                      : "border-hairline bg-cream/50 hover:border-forest-200"
                  }`}
                >
                  <div className="flex w-full items-center justify-between mb-2">
                    <Banknote className="h-5 w-5 text-forest-600" />
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        paymentMethod === "COD"
                          ? "border-forest-600 bg-forest-600 text-white"
                          : "border-neutral-300"
                      }`}
                    >
                      {paymentMethod === "COD" && <Check className="h-3 w-3" />}
                    </span>
                  </div>
                  <span className="font-semibold text-forest-900">
                    {t("codTitle")}
                  </span>
                  <span className="mt-0.5 text-xs text-muted">{t("codDesc")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("BANK")}
                  className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                    paymentMethod === "BANK"
                      ? "border-forest-600 bg-forest-50"
                      : "border-hairline bg-cream/50 hover:border-forest-200"
                  }`}
                >
                  <div className="flex w-full items-center justify-between mb-2">
                    <Building2 className="h-5 w-5 text-forest-600" />
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        paymentMethod === "BANK"
                          ? "border-forest-600 bg-forest-600 text-white"
                          : "border-neutral-300"
                      }`}
                    >
                      {paymentMethod === "BANK" && <Check className="h-3 w-3" />}
                    </span>
                  </div>
                  <span className="font-semibold text-forest-900">
                    {t("bankTitle")}
                  </span>
                  <span className="mt-0.5 text-xs text-muted">{t("bankDesc")}</span>
                </button>
              </div>

              {paymentMethod === "BANK" && (
                <div className="mt-5 rounded-xl border border-hairline bg-cream p-4">
                  <h3 className="text-micro font-semibold text-forest-900 mb-3">
                    {t("bankDetailsTitle")}
                  </h3>
                  <div className="divide-y divide-hairline rounded-lg border border-hairline bg-white">
                    {bankRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                      >
                        <div>
                          <span className="block text-[11px] text-muted">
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
                            className="inline-flex items-center gap-1 rounded-full border border-hairline px-2.5 py-1 text-[11px] font-semibold text-forest-900 hover:bg-forest-50"
                          >
                            {copiedField === row.label ? (
                              <>
                                <Check className="h-3 w-3 text-leaf-600" />
                                {t("copiedBtn")}
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                {t("copyBtn")}
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    ))}
                    <div className="flex items-center justify-between px-4 py-2.5 text-sm bg-forest-50/60">
                      <span className="font-medium text-forest-900">
                        {t("amountToTransfer")}
                      </span>
                      <span className="font-display text-lg font-semibold text-terracotta">
                        ₹{totalAmount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-5 flex items-start gap-3 rounded-xl border border-forest-100 bg-forest-50 p-4">
                <ShieldCheck className="h-5 w-5 text-forest-600 shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed text-forest-900">
                  {paymentMethod === "COD" ? t("codInfoNote") : t("bankInfoNote")}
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
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-forest-600 px-6 py-4 text-sm font-semibold text-white transition hover:bg-forest-900 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <MessageCircle className="h-5 w-5" />
                )}
                <span>
                  {isSubmitting ? t("placingOrder") : t("placeOrderBtn")}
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
