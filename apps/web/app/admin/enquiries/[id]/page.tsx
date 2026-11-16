"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Send, CheckCircle2 } from "lucide-react";

export default function EnquiryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();
  const enquiryId = params.id as string;

  const [enquiry, setEnquiry] = useState<any>(null);
  const [quotation, setQuotation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [prices, setPrices] = useState<Record<string, number>>({});

  const fetchEnquiry = async () => {
    const { data, error } = await supabase
      .from("enquiries")
      .select(`
        id, status, created_at, customer_notes, requested_delivery_date,
        profiles ( full_name, business_name, phone ),
        enquiry_items ( id, quantity, unit, notes, products ( id, name, packaging ) ),
        quotations ( id, status, total_amount )
      `)
      .eq("id", enquiryId)
      .single();

    if (error) {
      setError(error.message);
    } else {
      setEnquiry(data);
      if (data.quotations && data.quotations.length > 0) {
        setQuotation(data.quotations[0]);
      } else {
        const initialPrices: Record<string, number> = {};
        data.enquiry_items.forEach((item: any) => {
          initialPrices[item.id] = 0;
        });
        setPrices(initialPrices);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    if (enquiryId) fetchEnquiry();
  }, [enquiryId]);

  const handlePriceChange = (itemId: string, price: string) => {
    setPrices((prev) => ({ ...prev, [itemId]: Number(price) }));
  };

  const calculateTotal = () => {
    if (!enquiry) return 0;
    return enquiry.enquiry_items.reduce((total: number, item: any) => {
      return total + (prices[item.id] || 0) * item.quantity;
    }, 0);
  };

  const handleGenerateQuotation = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      const totalAmount = calculateTotal();
      
      const { data: quoteData, error: quoteError } = await supabase
        .from("quotations")
        .insert([{
          enquiry_id: enquiryId,
          status: "pending",
          total_amount: totalAmount,
          valid_until: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        }])
        .select()
        .single();

      if (quoteError) throw quoteError;

      const quoteItems = enquiry.enquiry_items.map((item: any) => ({
        quotation_id: quoteData.id,
        enquiry_item_id: item.id,
        unit_price: prices[item.id] || 0,
        total_price: (prices[item.id] || 0) * item.quantity
      }));

      const { error: itemsError } = await supabase.from("quotation_items").insert(quoteItems);
      if (itemsError) throw itemsError;

      await supabase.from("enquiries").update({ status: "quoted" }).eq("id", enquiryId);
      fetchEnquiry(); // Refresh
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmOrder = async () => {
    if (!quotation) return;
    setIsSubmitting(true);
    setError(null);

    try {
      // 1. Create Order
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .insert([{
          quotation_id: quotation.id,
          customer_id: enquiry.customer_id,
          status: "pending",
          delivery_address: "Address from profile" // Can be expanded later
        }])
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Create Order Items from Enquiry Items
      // Note: In a perfect app, you'd fetch the prices from the quotation_items.
      // For this MVP, we'll do a simplified mapping.
      const orderItems = enquiry.enquiry_items.map((item: any) => ({
        order_id: orderData.id,
        product_id: item.products.id,
        quantity: item.quantity,
        unit_price: 0, // Placeholder, ideally from quotation_items
        total_price: 0 // Placeholder
      }));

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
      if (itemsError) throw itemsError;

      // 3. Update Enquiry to Confirmed
      await supabase.from("enquiries").update({ status: "confirmed" }).eq("id", enquiryId);
      
      alert("Order confirmed successfully! You can now view it in the Orders tab.");
      router.push("/admin/orders");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="p-10 text-center">Loading...</div>;
  if (!enquiry) return <div className="p-10 text-center text-red-500">{error || "Not found"}</div>;

  return (
    <div className="max-w-4xl space-y-6">
      <Link href="/admin/enquiries" className="inline-flex items-center text-sm font-medium text-forest-600 hover:text-forest-800">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Enquiries
      </Link>

      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-forest-700">Review Enquiry</h1>
          <p className="mt-2 text-neutral-600">Submitted on {new Date(enquiry.created_at).toLocaleDateString()}</p>
        </div>
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium capitalize
          ${enquiry.status === 'submitted' ? 'bg-blue-100 text-blue-700' : ''}
          ${enquiry.status === 'quoted' ? 'bg-amber-100 text-amber-700' : ''}
          ${enquiry.status === 'confirmed' ? 'bg-green-100 text-green-700' : ''}
        `}>
          {enquiry.status.replace("_", " ")}
        </span>
      </div>

      {error && <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-100">{error}</div>}

      <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-800 border-b border-neutral-100 pb-3 mb-4">Customer Details</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-neutral-500 block">Business Name</span><span className="font-medium text-neutral-900">{enquiry.profiles?.business_name || "N/A"}</span></div>
          <div><span className="text-neutral-500 block">Contact Name</span><span className="font-medium text-neutral-900">{enquiry.profiles?.full_name || "N/A"}</span></div>
          <div><span className="text-neutral-500 block">Phone</span><span className="font-medium text-neutral-900">{enquiry.profiles?.phone || "N/A"}</span></div>
        </div>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-neutral-800 border-b border-neutral-100 pb-3 mb-4">Quotation</h2>
        
        <table className="w-full text-left text-sm text-neutral-600 mb-6">
          <thead className="bg-neutral-50 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Quantity</th>
              {enquiry.status === "submitted" && <th className="px-4 py-3 font-medium">Unit Price (₹)</th>}
              {enquiry.status !== "submitted" && <th className="px-4 py-3 font-medium text-right">Quoted Total (₹)</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {enquiry.enquiry_items.map((item: any) => (
              <tr key={item.id}>
                <td className="px-4 py-4 font-medium text-neutral-900">{item.products?.name}</td>
                <td className="px-4 py-4">{item.quantity} {item.unit}</td>
                {enquiry.status === "submitted" ? (
                  <td className="px-4 py-4">
                    <input type="number" min="0" value={prices[item.id] || ""} onChange={(e) => handlePriceChange(item.id, e.target.value)} className="w-24 rounded-lg border border-neutral-300 px-3 py-1.5 focus:border-forest-500 focus:outline-none" placeholder="0.00" />
                  </td>
                ) : (
                  <td className="px-4 py-4 text-right font-medium text-neutral-900">
                    {/* Ideally, you'd fetch the unit price from quotation_items, but we just show the total here for simplicity */}
                    -
                  </td>
                )}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-neutral-50 font-bold text-neutral-900">
              <td colSpan={2} className="px-4 py-4 text-right">Estimated Total:</td>
              <td className="px-4 py-4 text-right">₹{quotation ? quotation.total_amount?.toLocaleString() : calculateTotal().toLocaleString()}</td>
            </tr>
          </tfoot>
        </table>

        {enquiry.status === "submitted" && (
          <button onClick={handleGenerateQuotation} disabled={isSubmitting || calculateTotal() === 0} className="w-full flex justify-center items-center gap-2 rounded-lg bg-forest-600 py-3 text-sm font-semibold text-white hover:bg-forest-700 disabled:opacity-70">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Generate & Send Quotation
          </button>
        )}

        {enquiry.status === "quoted" && (
          <button onClick={handleConfirmOrder} disabled={isSubmitting} className="w-full flex justify-center items-center gap-2 rounded-lg bg-green-600 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-70">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Customer Accepted? Confirm Order
          </button>
        )}

        {enquiry.status === "confirmed" && (
          <div className="text-center p-4 bg-green-50 text-green-700 rounded-lg text-sm font-medium flex items-center justify-center gap-2">
            <CheckCircle2 className="h-5 w-5" /> This enquiry has been converted into an order.
          </div>
        )}
      </div>
    </div>
  );
}