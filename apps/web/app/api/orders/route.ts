import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_PAYMENT_METHODS = new Set(["COD", "BANK"]);
const MAX_ORDER_QTY = 100000;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // 1. Verify authenticated user on the server
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    // 2. Parse and strictly validate input
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const productSlug =
      typeof body.productSlug === "string" ? body.productSlug.trim() : "";
    const zoneId = typeof body.zoneId === "string" ? body.zoneId.trim() : "";
    const areaName =
      typeof body.areaName === "string" ? body.areaName.trim().slice(0, 120) : "";
    const address =
      typeof body.address === "string" ? body.address.trim().slice(0, 300) : "";
    const paymentMethod =
      typeof body.paymentMethod === "string"
        ? body.paymentMethod.trim().toUpperCase()
        : "";
    const parsedQty = Number(body.quantity);

    if (!productSlug || !zoneId) {
      return NextResponse.json(
        { error: "Missing product or delivery zone." },
        { status: 400 }
      );
    }

    if (!ALLOWED_PAYMENT_METHODS.has(paymentMethod)) {
      return NextResponse.json(
        { error: "Invalid payment method." },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(parsedQty) ||
      parsedQty <= 0 ||
      parsedQty > MAX_ORDER_QTY
    ) {
      return NextResponse.json(
        { error: "Invalid order quantity." },
        { status: 400 }
      );
    }

    // 3. Load authoritative product & delivery zone from DB
    const [prodRes, zoneRes] = await Promise.all([
      supabase
        .from("products")
        .select("id, name, slug, price, unit, min_order_quantity, is_available")
        .eq("slug", productSlug)
        .eq("is_available", true)
        .single(),
      supabase
        .from("delivery_zones")
        .select("id, zone_name, extra_rate_per_kg")
        .eq("id", zoneId)
        .single(),
    ]);

    if (prodRes.error || !prodRes.data) {
      return NextResponse.json(
        { error: "Product not found or unavailable." },
        { status: 404 }
      );
    }

    if (zoneRes.error || !zoneRes.data) {
      return NextResponse.json(
        { error: "Invalid delivery zone." },
        { status: 400 }
      );
    }

    const product = prodRes.data;
    const zone = zoneRes.data;
    const moq =
      Number(product.min_order_quantity) > 0
        ? Number(product.min_order_quantity)
        : 100;

    if (parsedQty < moq) {
      return NextResponse.json(
        {
          error: `Minimum order quantity is ${moq} ${product.unit || "kg"}.`,
        },
        { status: 400 }
      );
    }

    // 4. Recalculate authoritative price server-side (ignores any client price)
    let unitPrice = Number(product.price || 0);
    const { data: locPrice } = await supabase
      .from("product_location_prices")
      .select("price")
      .eq("product_id", product.id)
      .eq("zone_id", zone.id)
      .maybeSingle();

    if (locPrice && locPrice.price !== null && locPrice.price !== undefined) {
      unitPrice = Number(locPrice.price);
    } else if (zone.extra_rate_per_kg) {
      unitPrice += Number(zone.extra_rate_per_kg);
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      return NextResponse.json(
        { error: "Product price is not configured for this city." },
        { status: 400 }
      );
    }

    const totalAmount = Math.round(parsedQty * unitPrice * 100) / 100;
    const fullLocation = `${
      areaName && areaName !== zone.zone_name ? `${areaName}, ` : ""
    }${zone.zone_name}${address ? ` - ${address}` : ""}`;
    const paymentStatus =
      paymentMethod === "COD" ? "COD" : "pending_verification";

    // 5. Insert order with server-enforced customer_id, status, and totals
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        customer_id: user.id,
        status: "pending",
        delivery_location: fullLocation,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
      })
      .select("id")
      .single();

    if (orderError || !order) {
      console.error("Order insert failed:", orderError?.message);
      return NextResponse.json(
        { error: "Failed to place order. Please try again." },
        { status: 500 }
      );
    }

    const { error: itemError } = await supabase.from("order_items").insert({
      order_id: order.id,
      product_id: product.id,
      quantity: parsedQty,
      unit_price: unitPrice,
      total_price: totalAmount,
    });

    if (itemError) {
      console.error("Order item insert failed:", itemError.message);
      return NextResponse.json(
        { error: "Order created but item record failed. Please contact support." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      orderId: order.id,
      shortId: order.id.split("-")[0].toUpperCase(),
      unitPrice,
      totalAmount,
      fullLocation,
      paymentMethod,
      paymentStatus,
    });
  } catch (err) {
    console.error("Unexpected order API error:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
