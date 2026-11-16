"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Plus, Loader2, Image as ImageIcon, Trash2 } from "lucide-react";

type Offer = {
  id: string;
  title: string;
  image_url: string;
  link_url: string | null;
  is_active: boolean;
};

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("/products");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const supabase = createClient();

  const fetchOffers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("offers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setOffers(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchOffers(); }, []);

  const handleAddOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      setError("Please select a banner image.");
      return;
    }
    setIsSubmitting(true);
    setError(null);

    // 1. Upload Image to Supabase Storage
    const fileExt = imageFile.name.split('.').pop();
    const fileName = `banner-${Date.now()}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from("product-images") // We reuse the same bucket
      .upload(fileName, imageFile);

    if (uploadError) {
      setError(`Upload Error: ${uploadError.message}`);
      setIsSubmitting(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage.from("product-images").getPublicUrl(fileName);

    // 2. Save to Database
    const { error: dbError } = await supabase.from("offers").insert([{
      title,
      image_url: publicUrl,
      link_url: linkUrl,
      is_active: true
    }]);

    if (dbError) {
      setError(dbError.message);
    } else {
      setTitle(""); setLinkUrl("/products"); setImageFile(null);
      await fetchOffers();
    }
    setIsSubmitting(false);
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    await supabase.from("offers").update({ is_active: !currentStatus }).eq("id", id);
    fetchOffers();
  };

  const deleteOffer = async (id: string) => {
    if (confirm("Are you sure you want to delete this banner?")) {
      await supabase.from("offers").delete().eq("id", id);
      fetchOffers();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-forest-700">Offers & Banners</h1>
        <p className="mt-2 text-neutral-600">Manage promotional sliders for the homepage.</p>
      </div>

      {error && <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-100">{error}</div>}

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Add Offer Form */}
        <div className="lg:col-span-1">
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-neutral-800 flex items-center gap-2 mb-4">
              <Plus className="h-5 w-5 text-forest-600" /> Add New Banner
            </h2>
            
            <form onSubmit={handleAddOffer} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-neutral-700">Offer Title</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full rounded-lg border border-neutral-300 px-4 py-2" placeholder="e.g. Summer Mango Sale!" />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-neutral-700">Banner Image (Wide Format)</label>
                <label className="flex-1 cursor-pointer bg-neutral-50 border border-neutral-300 border-dashed rounded-lg p-6 text-center text-sm text-neutral-500 hover:bg-neutral-100">
                  <ImageIcon className="h-6 w-6 mx-auto mb-2 text-neutral-400" />
                  {imageFile ? imageFile.name : "Click to upload banner"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                </label>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-neutral-700">Link URL (Where clicking goes)</label>
                <select value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2">
                  <option value="/products">All Products</option>
                  <option value="/products?category=fresh-indian-vegetables">Fresh Vegetables</option>
                  <option value="/products?category=exotic-vegetables">Exotic Vegetables</option>
                  <option value="/products?category=domestic-fruits">Domestic Fruits</option>
                  <option value="/contact">Contact Us</option>
                </select>
              </div>

              <button type="submit" disabled={isSubmitting} className="w-full flex justify-center items-center gap-2 rounded-lg bg-forest-600 py-2.5 text-sm font-semibold text-white hover:bg-forest-700 disabled:opacity-70">
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {isSubmitting ? "Uploading..." : "Publish Banner"}
              </button>
            </form>
          </div>
        </div>

        {/* Offers List */}
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-neutral-500">Loading banners...</div>
            ) : offers.length === 0 ? (
              <div className="p-8 text-center text-neutral-500">No banners created yet.</div>
            ) : (
              <table className="w-full text-left text-sm text-neutral-600">
                <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b border-neutral-200">
                  <tr>
                    <th className="px-6 py-4 font-medium">Banner</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {offers.map((offer) => (
                    <tr key={offer.id} className="hover:bg-neutral-50">
                      <td className="px-6 py-4">
                        <img src={offer.image_url} alt={offer.title} className="h-16 w-32 object-cover rounded border border-neutral-200" />
                        <div className="font-medium text-neutral-900 mt-2">{offer.title}</div>
                      </td>
                      <td className="px-6 py-4">
                        <button onClick={() => toggleActive(offer.id, offer.is_active)} className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${offer.is_active ? 'bg-green-100 text-green-700' : 'bg-neutral-100 text-neutral-600'}`}>
                          {offer.is_active ? "Active" : "Hidden"}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => deleteOffer(offer.id)} className="text-red-500 hover:text-red-700 p-2">
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}