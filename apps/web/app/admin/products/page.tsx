"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Plus, Loader2, Image as ImageIcon, Edit, X, Trash2, Search } from "lucide-react";

type Category = { id: string; name: string; };
type Product = {
  id: string; name: string; slug: string; description: string | null; is_available: boolean; image_url: string | null;
  category_id: string; min_order_quantity: number; unit: string; categories: { name: string } | null;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [moq, setMoq] = useState("10");
  const [unit, setUnit] = useState("kg");
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);

  const supabase = createClient();

  const fetchData = async () => {
    setLoading(true);
    const { data: catData } = await supabase.from("categories").select("id, name");
    if (catData) setCategories(catData);

    const { data: prodData, error: prodError } = await supabase
      .from("products")
      .select(`id, name, slug, description, is_available, image_url, category_id, min_order_quantity, unit, categories ( name )`)
      .order("created_at", { ascending: false });

    if (prodError) setError(prodError.message);
    else setProducts(prodData as any || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (product.categories?.name && product.categories.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleEditClick = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description || "");
    setCategoryId(product.category_id);
    setMoq(product.min_order_quantity.toString());
    setUnit(product.unit || "kg");
    setIsAvailable(product.is_available);
    setExistingImageUrl(product.image_url);
    setImageFile(null);
    setTimeout(() => {
      document.getElementById("product-form")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleDeleteClick = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) setError(error.message);
      else await fetchData();
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setCategoryId("");
    setMoq("10");
    setUnit("kg");
    setIsAvailable(true);
    setImageFile(null);
    setExistingImageUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) { setError("Please select a category."); return; }
    setIsSubmitting(true);
    setError(null);

    let uploadedImageUrl = existingImageUrl;

    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage.from("product-images").upload(fileName, imageFile);
      if (uploadError) {
        setError(`Image Upload Error: ${uploadError.message}`);
        setIsSubmitting(false);
        return;
      }
      const { data: { publicUrl } } = supabase.storage.from("product-images").getPublicUrl(fileName);
      uploadedImageUrl = publicUrl;
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

    const payload = {
      name, slug, description, category_id: categoryId, is_available: isAvailable,
      image_url: uploadedImageUrl,
      min_order_quantity: Number(moq), unit: unit,
      origin: "India", packaging: "Bulk" 
    };

    let dbError;
    if (editingId) {
      const { error } = await supabase.from("products").update(payload).eq("id", editingId);
      dbError = error;
    } else {
      const { error } = await supabase.from("products").insert([payload]);
      dbError = error;
    }

    if (dbError) {
      setError(dbError.message);
    } else {
      resetForm();
      await fetchData();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-forest-700">Products</h1>
          <p className="mt-2 text-neutral-600">Manage your wholesale catalogue.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search products to find duplicates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-4 text-sm focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="bg-forest-50 text-forest-700 px-4 py-2 rounded-lg font-bold text-sm border border-forest-100 text-center shrink-0">
            {searchQuery ? `Found: ${filteredProducts.length} / ${products.length}` : `Total Items: ${products.length}`}
          </div>
        </div>
      </div>

      {error && <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-100">{error}</div>}

      <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-neutral-500">Loading...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-8 text-center text-neutral-500">
            {searchQuery ? `No products found matching "${searchQuery}".` : "No products found. Add your first product below."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-neutral-600 min-w-[600px]">
              <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="px-6 py-4 font-medium">Product</th>
                  <th className="px-6 py-4 font-medium">Category</th>
                  <th className="px-6 py-4 font-medium">MOQ</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4 flex items-center gap-3">
                      {product.image_url ? (
                        <img src={product.image_url} alt={product.name} className="h-10 w-10 rounded object-cover shrink-0" />
                      ) : (
                        <div className="h-10 w-10 rounded bg-neutral-100 flex items-center justify-center shrink-0"><ImageIcon className="h-4 w-4 text-neutral-400" /></div>
                      )}
                      <div className="font-medium text-neutral-900">{product.name}</div>
                    </td>
                    <td className="px-6 py-4">{product.categories?.name || "-"}</td>
                    <td className="px-6 py-4 font-bold">{product.min_order_quantity} {product.unit}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${product.is_available ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                        {product.is_available ? "In Stock" : "Out of Stock"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button onClick={() => handleEditClick(product)} className="text-forest-600 hover:text-forest-800 font-medium text-sm flex items-center gap-1">
                          <Edit className="h-4 w-4" /> Edit
                        </button>
                        <button onClick={() => handleDeleteClick(product.id)} className="text-red-500 hover:text-red-700 font-medium text-sm flex items-center gap-1">
                          <Trash2 className="h-4 w-4" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Form Section */}
      <div id="product-form" className="pt-8 border-t border-neutral-200">
        <div className="max-w-2xl mx-auto rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-neutral-800 flex items-center gap-2">
              {editingId ? <Edit className="h-5 w-5 text-forest-600" /> : <Plus className="h-5 w-5 text-forest-600" />}
              {editingId ? "Edit Product" : "Add New Product"}
            </h2>
            {editingId && (
              <button onClick={resetForm} className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1 bg-red-50 px-3 py-1.5 rounded-lg">
                <X className="h-4 w-4" /> Cancel Edit
              </button>
            )}
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">Category *</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none">
                <option value="">Select a category...</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">Product Name *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none" placeholder="e.g. Green Capsicum" />
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">Minimum Order Qty (MOQ)</label>
                  <input type="number" min="1" value={moq} onChange={(e) => setMoq(e.target.value)} required className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none" />
               </div>
               <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">Unit</label>
                  <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none">
                    <option value="kg">kg</option>
                    <option value="box">box</option>
                    <option value="bag">bag</option>
                    <option value="crate">crate</option>
                  </select>
               </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">Description (Uses & Advantages)</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={5} className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 focus:border-forest-500 focus:outline-none" placeholder="Write short lines about product uses and advantages..." />
            </div>

            <div className="flex items-center gap-2 bg-neutral-50 p-4 rounded-lg border border-neutral-200">
              <input type="checkbox" id="stock" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} className="h-5 w-5 rounded border-neutral-300 text-forest-600 focus:ring-forest-500 cursor-pointer" />
              <label htmlFor="stock" className="text-sm font-bold text-neutral-900 cursor-pointer select-none">Product is In Stock</label>
            </div>

            <div className="pt-2">
              <label className="mb-2 block text-sm font-medium text-neutral-700">Product Image</label>
              <label className="flex-1 cursor-pointer bg-neutral-50 border border-neutral-300 border-dashed rounded-lg p-6 text-center text-sm text-neutral-500 hover:bg-neutral-100 transition">
                <ImageIcon className="h-8 w-8 mx-auto mb-2 text-neutral-400" />
                {imageFile ? imageFile.name : existingImageUrl ? "Change Current Image" : "Click to upload image"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
              </label>
              {existingImageUrl && !imageFile && (
                <img src={existingImageUrl} alt="Current" className="mt-3 h-20 w-20 object-cover rounded shadow-sm border border-neutral-200" />
              )}
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full flex justify-center items-center gap-2 rounded-lg bg-forest-600 py-3.5 text-base font-bold text-white hover:bg-forest-700 disabled:opacity-70 mt-4">
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
              {isSubmitting ? "Saving..." : editingId ? "Update Product" : "Save Product"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}