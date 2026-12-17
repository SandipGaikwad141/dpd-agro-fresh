"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Loader2, ShoppingCart, MapPin, CheckCircle2, Clock } from "lucide-react";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select(`
        id, status, created_at, total_amount, delivery_location, payment_status, payment_method,
        profiles ( business_name, full_name, phone ),
        order_items ( quantity, unit_price, products ( name ) )
      `)
      .order("created_at", { ascending: false });

    if (!error && data) setOrders(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [supabase]);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    await supabase.from("orders").update({ payment_status: newStatus }).eq("id", orderId);
    fetchOrders(); // Refresh the list
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-forest-600" /></div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-forest-700">Orders & Payments</h1>
        <p className="mt-2 text-neutral-600">Verify payments manually and update order statuses.</p>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
        {orders.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <ShoppingCart className="h-12 w-12 text-neutral-300 mb-4" />
            <h3 className="text-lg font-medium text-neutral-900">No orders yet</h3>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-neutral-600 min-w-[900px]">
              <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="px-6 py-4 font-medium">Date & ID</th>
                  <th className="px-6 py-4 font-medium">Customer</th>
                  <th className="px-6 py-4 font-medium">Order Details</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-bold text-neutral-900">#{order.id.split("-")[0].toUpperCase()}</div>
                      <div className="text-xs text-neutral-500">{new Date(order.created_at).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-neutral-900">{order.profiles?.full_name || "Customer"}</div>
                      <div className="text-xs text-neutral-500">{order.profiles?.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <ul className="list-disc pl-4 text-xs mb-2">
                        {order.order_items.map((item: any, idx: number) => (
                          <li key={idx}>{item.products?.name} ({item.quantity} kg)</li>
                        ))}
                      </ul>
                      <div className="flex items-start gap-1 text-[10px] text-neutral-500 max-w-xs">
                        <MapPin size={10} className="mt-0.5 shrink-0" /> <span className="line-clamp-1">{order.delivery_location}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-forest-700">
                      ₹{order.total_amount?.toLocaleString() || 0}
                      <div className="text-[10px] text-neutral-500 font-normal uppercase mt-1">{order.payment_method}</div>
                    </td>
                    <td className="px-6 py-4">
                      {/* Dropdown to update status */}
                      <select 
                        value={order.payment_status}
                        onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                        className={`text-xs font-bold uppercase rounded-full px-3 py-1.5 border outline-none cursor-pointer
                          ${order.payment_status === 'paid' ? 'bg-green-100 text-green-700 border-green-200' : 
                            order.payment_status === 'pending_verification' ? 'bg-amber-100 text-amber-700 border-amber-200' : 
                            'bg-neutral-100 text-neutral-700 border-neutral-200'}
                        `}
                      >
                      <option value="COD">COD (Cash Pending)</option>
<option value="pending_verification">Bank Transfer (Verify)</option>
<option value="paid">Paid (Verified)</option>
<option value="failed">Cancelled / Failed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}