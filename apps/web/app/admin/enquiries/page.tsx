"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Eye } from "lucide-react";

type Enquiry = {
  id: string;
  status: string;
  created_at: string;
  customer_notes: string | null;
  profiles: { full_name: string | null; business_name: string | null; phone: string | null } | null;
  enquiry_items: { quantity: number; unit: string; products: { name: string } | null }[];
};

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const fetchEnquiries = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("enquiries")
      .select(`
        id, status, created_at, customer_notes,
        profiles ( full_name, business_name, phone ),
        enquiry_items ( quantity, unit, products ( name ) )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setEnquiries(data as any || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-forest-700">Customer Enquiries</h1>
        <p className="mt-2 text-neutral-600">
          Review bulk quotation requests from your customers.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-100">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-neutral-500">Loading enquiries...</div>
        ) : enquiries.length === 0 ? (
          <div className="p-8 text-center text-neutral-500">
            No enquiries found yet.
          </div>
        ) : (
          <table className="w-full text-left text-sm text-neutral-600">
            <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b border-neutral-200">
              <tr>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Items Requested</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {enquiries.map((enquiry) => (
                <tr key={enquiry.id} className="hover:bg-neutral-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {new Date(enquiry.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-neutral-900">
                      {enquiry.profiles?.business_name || enquiry.profiles?.full_name || "Unknown Customer"}
                    </div>
                    <div className="text-xs text-neutral-500">{enquiry.profiles?.phone || "No phone"}</div>
                  </td>
                  <td className="px-6 py-4">
                    <ul className="list-disc pl-4 text-xs">
                      {enquiry.enquiry_items.map((item, idx) => (
                        <li key={idx}>
                          {item.products?.name || "Deleted Product"} ({item.quantity} {item.unit})
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize
                      ${enquiry.status === 'submitted' ? 'bg-blue-50 text-blue-700' : ''}
                      ${enquiry.status === 'quoted' ? 'bg-amber-50 text-amber-700' : ''}
                      ${enquiry.status === 'confirmed' ? 'bg-green-50 text-green-700' : ''}
                    `}>
                      {enquiry.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/admin/enquiries/${enquiry.id}`} className="text-forest-600 hover:text-forest-800" title="View Details">
  <Eye className="h-5 w-5 inline" />
</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}