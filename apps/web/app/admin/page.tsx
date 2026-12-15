"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Package, Tags, FileText, Loader2 } from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({
    products: 0,
    categories: 0,
    pendingEnquiries: 0,
  });
  const [recentEnquiries, setRecentEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);

      // 1. Get Product Count
      const { count: productCount } = await supabase
        .from("products")
        .select("*", { count: "exact", head: true });

      // 2. Get Category Count
      const { count: categoryCount } = await supabase
        .from("categories")
        .select("*", { count: "exact", head: true });

      // 3. Get Pending Enquiries Count (status = 'submitted')
      const { count: enquiryCount } = await supabase
        .from("enquiries")
        .select("*", { count: "exact", head: true })
        .eq("status", "submitted");

      // 4. Get Recent Enquiries for the list
      const { data: recent } = await supabase
        .from("enquiries")
        .select(`
          id, created_at, status,
          profiles ( business_name, full_name )
        `)
        .order("created_at", { ascending: false })
        .limit(5);

      setMetrics({
        products: productCount || 0,
        categories: categoryCount || 0,
        pendingEnquiries: enquiryCount || 0,
      });
      setRecentEnquiries(recent || []);
      setLoading(false);
    };

    fetchDashboardData();
  }, [supabase]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-forest-700">Dashboard Overview</h1>
        <p className="mt-2 text-neutral-600">
          Welcome back. Here is what is happening with DPD Agro Enterprises today.
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-500">Total Products</p>
              <p className="mt-2 text-3xl font-bold text-neutral-900">{metrics.products}</p>
            </div>
            <div className="rounded-lg bg-forest-50 p-3 text-forest-600">
              <Package className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-500">Categories</p>
              <p className="mt-2 text-3xl font-bold text-neutral-900">{metrics.categories}</p>
            </div>
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <Tags className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-500">Pending Enquiries</p>
              <p className="mt-2 text-3xl font-bold text-neutral-900">{metrics.pendingEnquiries}</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-3 text-amber-600">
              <FileText className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Enquiries */}
      <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-neutral-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-neutral-800">Recent Enquiries</h2>
          <Link href="/admin/enquiries" className="text-sm font-medium text-forest-600 hover:text-forest-800">
            View All
          </Link>
        </div>
        
        {recentEnquiries.length === 0 ? (
          <div className="p-8 text-center text-sm text-neutral-500">
            No enquiries yet.
          </div>
        ) : (
          <table className="w-full text-left text-sm text-neutral-600">
            <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b border-neutral-200">
              <tr>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {recentEnquiries.map((enquiry) => (
                <tr key={enquiry.id} className="hover:bg-neutral-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {new Date(enquiry.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 font-medium text-neutral-900">
                    {enquiry.profiles?.business_name || enquiry.profiles?.full_name || "Unknown"}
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
                    <Link href={`/admin/enquiries/${enquiry.id}`} className="text-forest-600 hover:text-forest-800 font-medium text-sm">
                      Review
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