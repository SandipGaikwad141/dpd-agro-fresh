"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, FileText, ChevronRight, Loader2, Package } from "lucide-react";

export default function AccountPage() {
  const [user, setUser] = useState<any>(null);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const fetchUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push("/auth/login");
        return;
      }
      setUser(user);

      // Fetch their enquiries
      const { data: enquiryData } = await supabase
        .from("enquiries")
        .select(`
          id, status, created_at,
          enquiry_items ( quantity, unit, products ( name ) ),
          quotations ( total_amount )
        `)
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false });

      if (enquiryData) setEnquiries(enquiryData);
      setLoading(false);
    };

    fetchUserData();
  }, [router, supabase]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8 flex items-center gap-4 bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
          <div className="bg-forest-100 p-4 rounded-full text-forest-700">
            <User size={32} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">
              Welcome, {user?.user_metadata?.full_name || "Valued Customer"}
            </h1>
            <p className="text-sm text-neutral-500">{user?.email}</p>
            {user?.user_metadata?.business_name && (
              <p className="text-sm font-semibold text-forest-600 mt-1">{user.user_metadata.business_name}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Sidebar */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
              <Link href="/account" className="flex items-center justify-between p-4 bg-forest-50 text-forest-700 font-bold border-l-4 border-forest-600">
                <div className="flex items-center gap-2">
                  <FileText size={18} /> My Enquiries
                </div>
                <ChevronRight size={16} />
              </Link>
              <Link href="/wishlist" className="flex items-center justify-between p-4 text-neutral-600 hover:bg-neutral-50 font-medium border-l-4 border-transparent transition">
                <div className="flex items-center gap-2">
                  <Package size={18} /> My Wishlist
                </div>
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>

          {/* Main Content */}
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-xl font-bold text-neutral-900 mb-4">Enquiry History</h2>
            
            {enquiries.length === 0 ? (
              <div className="bg-white rounded-xl border border-neutral-200 p-8 text-center shadow-sm">
                <FileText className="h-12 w-12 text-neutral-300 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-neutral-900">No enquiries yet</h3>
                <p className="text-sm text-neutral-500 mt-1 mb-4">You haven't requested any bulk quotes.</p>
                <Link href="/products" className="inline-block bg-forest-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-forest-700 transition">
                  Browse Products
                </Link>
              </div>
            ) : (
              enquiries.map((enquiry) => (
                <div key={enquiry.id} className="bg-white rounded-xl border border-neutral-200 p-5 shadow-sm hover:shadow-md transition">
                  <div className="flex justify-between items-center border-b border-neutral-100 pb-3 mb-3">
                    <div>
                      <p className="text-sm font-bold text-neutral-900">
                        Enquiry Date: {new Date(enquiry.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-neutral-500">ID: {enquiry.id.split("-")[0].toUpperCase()}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                      ${enquiry.status === 'submitted' ? 'bg-blue-50 text-blue-700' : ''}
                      ${enquiry.status === 'quoted' ? 'bg-amber-50 text-amber-700' : ''}
                      ${enquiry.status === 'confirmed' ? 'bg-green-50 text-green-700' : ''}
                      ${enquiry.status === 'closed' ? 'bg-neutral-100 text-neutral-600' : ''}
                    `}>
                      {enquiry.status}
                    </span>
                  </div>
                  
                  <div className="space-y-1 mb-4">
                    {enquiry.enquiry_items.map((item: any, idx: number) => (
                      <p key={idx} className="text-sm text-neutral-700">
                        • {item.products?.name} <span className="text-neutral-400">({item.quantity} {item.unit})</span>
                      </p>
                    ))}
                  </div>

                  {enquiry.quotations && enquiry.quotations.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg flex justify-between items-center mt-2">
                      <span className="text-sm font-bold text-amber-900">Quotation Total:</span>
                      <span className="text-lg font-bold text-amber-900">₹{enquiry.quotations[0].total_amount?.toLocaleString()}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}