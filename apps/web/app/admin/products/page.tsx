"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Plus, Loader2, Image as ImageIcon } from "lucide-react";

type Category = { id: string; name: string; };
type Product = {
  id: string; name: string; slug: string; origin: string | null; packaging: string | null;
  min_order_quantity: number; unit: string; is_available: boolean; image_url: string | null;
  categories: { name: string } | null;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [origin, setOrigin] = useState("");
  const [packaging, setPackaging] = useState("");
  const [moq, setMoq] = useState("1");
  const [unit, setUnit] = useState("kg");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const supabase = createClient();

  const fetchData = async () => {
    setLoading(true);
    const { data: catData } = await supabase.from("categories").select("id, name");
    if (catData) setCategories(catData);

    const { data: prodData, error: prodError } = await supabase
      .from("products")
      .select(`id, name, slug, origin, packaging, min_order_quantity, unit, is_available, image_url, categories ( name )`)
      .order("created_at", { ascending: false });

    if (prodError) setError(prodError.message);
    else setProducts(prodData as any || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    setSlug(newName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""));
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) { setError("Please select a category."); return; }
    setIsSubmitting(true);
    setError(null);

    let uploadedImageUrl = null;

    // 1. Upload Image if selected
    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(fileName, imageFile);

      if (uploadError) {
        setError(`Image Upload Error: ${uploadError.message}`);
        setIsSubmitting(false);
        return;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage.from("product-images").getPublicUrl(fileName);
      uploadedImageUrl = publicUrl;
    }

    // 2. Save Product to Database
    const { error } = await supabase.from("products").insert([{
      name, slug, category_id: categoryId, description, origin, packaging,
      min_order_quantity: Number(moq), unit, image_url: uploadedImageUrl,
    }]);

    if (error) {
      setError(error.message);
    } else {
      setName(""); setSlug(""); setDescription(""); setOrigin(""); setPackaging(""); setMoq("1"); setCategoryId(""); setImageFile(null);
      await fetchData();
    }
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-forest-700">Products</h1>
        <p className="mt-2 text-neutral-600">Manage your wholesale product catalogue and photos.</p>
      </div>

      {error && <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-100">{error}</div>}

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-neutral-800 flex items-center gap-2 mb-4">
              <Plus className="h-5 w-5 text-forest-600" /> Add Product
            </h2>
            
            {categories.length === 0 ? (
              <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">Add a Category first.</p>
            ) : (
              <form onSubmit={handleAddProduct} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">Category</label>
                  <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required className="w-full rounded-lg border border-neutral-300 px-4 py-2">
                    <option value="">Select a category...</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">Product Name</label>
                  <input type="text" value={name} onChange={handleNameChange} required className="w-full rounded-lg border border-neutral-300 px-4 py-2" placeholder="e.g. Green Capsicum" />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">Product Image</label>
                  <div className="flex items-center gap-3">
                    <label className="flex-1 cursor-pointer bg-neutral-50 border border-neutral-300 border-dashed rounded-lg p-3 text-center text-sm text-neutral-500 hover:bg-neutral-100">
                      <ImageIcon className="h-5 w-5 mx-auto mb-1 text-neutral-400" />
                      {imageFile ? imageFile.name : "Click to upload image"}
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-neutral-700">Origin</label>
                    <input type="text" value={origin} onChange={(e) => setOrigin(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2" placeholder="Maharashtra" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-neutral-700">Packaging</label>
                    <input type="text" value={packaging} onChange={(e) => setPackaging(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2" placeholder="10kg Carton" />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">MOQ & Unit</label>
                  <div className="flex">
                    <input type="number" value={moq} onChange={(e) => setMoq(e.target.value)} required min="1" className="w-full rounded-l-lg border border-neutral-300 px-4 py-2 border-r-0" />
                    <select value={unit} onChange={(e) => setUnit(e.target.value)} className="rounded-r-lg border border-neutral-300 bg-neutral-50 px-2 py-2 text-sm">
                      <option value="kg">kg</option>
                      <option value="ton">ton</option>
                      <option value="box">box</option>
                    </select>
                  </div>
                </div>

                <button type="submit" disabled={isSubmitting} className="w-full flex justify-center items-center gap-2 rounded-lg bg-forest-600 py-2.5 text-sm font-semibold text-white hover:bg-forest-700 disabled:opacity-70">
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {isSubmitting ? "Saving..." : "Save Product"}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-neutral-500">Loading...</div>
            ) : products.length === 0 ? (
              <div className="p-8 text-center text-neutral-500">No products found.</div>
            ) : (
              <table className="w-full text-left text-sm text-neutral-600">
                <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b border-neutral-200">
                  <tr>
                    <th className="px-6 py-4 font-medium">Product</th>
                    <th className="px-6 py-4 font-medium">Category</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-neutral-50">
                      <td className="px-6 py-4 flex items-center gap-3">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.name} className="h-10 w-10 rounded object-cover" />
                        ) : (
                          <div className="h-10 w-10 rounded bg-neutral-100 flex items-center justify-center"><ImageIcon className="h-4 w-4 text-neutral-400" /></div>
                        )}
                        <div>
                          <div className="font-medium text-neutral-900">{product.name}</div>
                          <div className="text-xs text-neutral-500">Min: {product.min_order_quantity} {product.unit}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">{product.categories?.name || "-"}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">
                          {product.is_available ? "Available" : "Out"}
                        </span>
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