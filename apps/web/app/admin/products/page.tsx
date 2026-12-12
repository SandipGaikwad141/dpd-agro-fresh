"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Plus, Loader2, Image as ImageIcon, Edit, X, Trash2, Search, Check, MapPin, Filter } from "lucide-react";

type Category = { id: string; name: string; };
type Zone = { id: string; zone_name: string; };
type Product = {
  id: string; name: string; slug: string; description: string | null; is_available: boolean; image_url: string | null;
  category_id: string; min_order_quantity: number; unit: string; price: number; categories: { name: string } | null;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  
  // Filters
  const [selectedZoneId, setSelectedZoneId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStock, setFilterStock] = useState<"all" | "in" | "out">("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  
  // Location Pricing State
  const [zonePrices, setZonePrices] = useState<Record<string, number>>({});
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const [savingPriceId, setSavingPriceId] = useState<string | null>(null);
  const [savedPriceId, setSavedPriceId] = useState<string | null>(null);

  // Form State for Add/Edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [moq, setMoq] = useState("100");
  const [unit, setUnit] = useState("kg");
  const [price, setPrice] = useState("0");
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  // 1. Fetch Initial Data
  const fetchData = async () => {
    setLoading(true);
    const { data: catData } = await supabase.from("categories").select("id, name");
    if (catData) setCategories(catData);

    const { data: zoneData } = await supabase.from("delivery_zones").select("id, zone_name").order("zone_name");
    if (zoneData) {
      setZones(zoneData);
      if (!selectedZoneId && zoneData.length > 0) setSelectedZoneId(zoneData[0].id);
    }

    // Default sort by name, we will handle stock sorting in UI
    const { data: prodData, error: prodError } = await supabase
      .from("products")
      .select(`id, name, slug, description, is_available, image_url, category_id, min_order_quantity, unit, price, categories ( name )`)
      .order("name", { ascending: true });

    if (prodError) setError(prodError.message);
    else setProducts(prodData as any || []);
    setLoading(false);
  };

  // 2. Fetch Prices when Zone Changes
  const fetchZonePrices = async (zoneId: string) => {
    if (!zoneId) return;
    const { data } = await supabase.from("product_location_prices").select("product_id, price").eq("zone_id", zoneId);
    const priceMap: Record<string, number> = {};
    const inputMap: Record<string, string> = {};
    data?.forEach(p => { 
      priceMap[p.product_id] = p.price; 
      inputMap[p.product_id] = p.price.toString();
    });
    setZonePrices(priceMap);
    setInputValues(inputMap);
  };

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { if (selectedZoneId) fetchZonePrices(selectedZoneId); }, [selectedZoneId]);

  // 3. Save Inline Price
  const handleSavePrice = async (productId: string, value: string) => {
    const newPrice = Number(value);
    if (isNaN(newPrice) || newPrice < 0) return;
    if (zonePrices[productId] === newPrice) return;

    setSavingPriceId(productId);
    const { error } = await supabase.from("product_location_prices").upsert({
      product_id: productId,
      zone_id: selectedZoneId,
      price: newPrice
    }, { onConflict: 'product_id, zone_id' });

    if (error) {
      alert("Failed to save price: " + error.message);
    } else {
      setSavedPriceId(productId);
      setTimeout(() => setSavedPriceId(null), 2000);
      setZonePrices({ ...zonePrices, [productId]: newPrice });
    }
    setSavingPriceId(null);
  };

  // 4. Edit / Delete / Add Product Handlers
  const handleEditClick = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description || "");
    setCategoryId(product.category_id);
    setMoq(product.min_order_quantity.toString());
    setUnit(product.unit || "kg");
    setPrice(product.price?.toString() || "0");
    setIsAvailable(product.is_available);
    setExistingImageUrl(product.image_url);
    setImageFile(null);
    setTimeout(() => document.getElementById("product-form")?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const handleDeleteClick = async (id: string) => {
    if (window.confirm("Are you sure? This will hide the product if it has existing orders.")) {
      // First try to delete
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) {
        // If it fails due to foreign key (orders exist), just hide it
        await supabase.from("products").update({ is_available: false }).eq("id", id);
        alert("Product has existing orders, so it was hidden instead of deleted.");
      }
      await fetchData();
    }
  };

  const resetForm = () => {
    setEditingId(null); setName(""); setDescription(""); setCategoryId(""); setMoq("100");
    setUnit("kg"); setPrice("0"); setIsAvailable(true); setImageFile(null); setExistingImageUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) { setError("Please select a category."); return; }
    setIsSubmitting(true);

    let uploadedImageUrl = existingImageUrl;
    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from("product-images").upload(fileName, imageFile);
      if (uploadError) { setError(uploadError.message); setIsSubmitting(false); return; }
      const { data: { publicUrl } } = supabase.storage.from("product-images").getPublicUrl(fileName);
      uploadedImageUrl = publicUrl;
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
    const payload = {
      name, slug, description, category_id: categoryId, is_available: isAvailable,
      image_url: uploadedImageUrl, min_order_quantity: Number(moq), unit, price: Number(price),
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

    if (dbError) setError(dbError.message);
    else { resetForm(); await fetchData(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    setIsSubmitting(false);
  };

  // --- Filtering Logic ---
  const filteredProducts = products
    .filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStock = filterStock === "all" ? true : filterStock === "in" ? p.is_available : !p.is_available;
      const matchCat = filterCategory === "all" ? true : p.category_id === filterCategory;
      return matchSearch && matchStock && matchCat;
    })
    .sort((a, b) => {
      // Sort In Stock first
      if (a.is_available === b.is_available) return a.name.localeCompare(b.name);
      return a.is_available ? -1 : 1;
    });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-forest-700">Products & Daily Pricing</h1>
        <p className="mt-2 text-neutral-600">Manage products and set location-wise prices.</p>
      </div>

      {error && <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-100">{error}</div>}

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2 bg-forest-50 px-3 py-2 rounded-lg border border-forest-200">
          <MapPin className="h-5 w-5 text-forest-700" />
          <span className="text-sm font-bold text-forest-800">Pricing Zone:</span>
          <select value={selectedZoneId} onChange={(e) => setSelectedZoneId(e.target.value)} className="bg-transparent font-bold text-forest-800 outline-none cursor-pointer">
            {zones.map(z => <option key={z.id} value={z.id}>{z.zone_name}</option>)}
          </select>
        </div>

        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input type="text" placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-4 text-sm focus:border-forest-500 outline-none" />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-neutral-500" />
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="rounded-lg border border-neutral-300 py-2 px-3 text-sm focus:border-forest-500 outline-none cursor-pointer">
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          <select value={filterStock} onChange={(e) => setFilterStock(e.target.value as any)} className="rounded-lg border border-neutral-300 py-2 px-3 text-sm focus:border-forest-500 outline-none cursor-pointer">
            <option value="all">All Stock</option>
            <option value="in">In Stock Only</option>
            <option value="out">Out of Stock Only</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-neutral-500">Loading...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-8 text-center text-neutral-500">No products match your filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-neutral-600 min-w-[900px]">
              <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b border-neutral-200">
                <tr>
                  <th className="px-6 py-4 font-medium">Product</th>
                  <th className="px-6 py-4 font-medium">Category</th>
                  <th className="px-6 py-4 font-medium w-48 text-forest-700">
                    Price for {zones.find(z=>z.id===selectedZoneId)?.zone_name}
                  </th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredProducts.map((product) => {
                  const currentInputValue = inputValues[product.id] !== undefined ? inputValues[product.id] : (zonePrices[product.id] ?? product.price).toString();
                  
                  return (
                    <tr key={product.id} className={`hover:bg-neutral-50 ${!product.is_available ? 'bg-neutral-50/50' : ''}`}>
                      <td className="px-6 py-4 flex items-center gap-3">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.name} className="h-10 w-10 rounded object-cover shrink-0" />
                        ) : (
                          <div className="h-10 w-10 rounded bg-neutral-100 flex items-center justify-center shrink-0"><ImageIcon className="h-4 w-4 text-neutral-400" /></div>
                        )}
                        <div>
                          <div className={`font-medium ${product.is_available ? 'text-neutral-900' : 'text-neutral-500'}`}>{product.name}</div>
                          <div className="text-xs text-neutral-400">{product.min_order_quantity} {product.unit} MOQ</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">{product.categories?.name || "-"}</td>
                      
                      <td className="px-6 py-4">
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 font-bold">₹</span>
                          <input 
                            type="number" 
                            min="0"
                            value={currentInputValue}
                            onChange={(e) => setInputValues({ ...inputValues, [product.id]: e.target.value })}
                            onBlur={(e) => handleSavePrice(product.id, e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                            className="w-full rounded-md border border-neutral-300 pl-7 pr-8 py-2 font-bold text-neutral-900 focus:border-forest-500 focus:ring-2 focus:ring-forest-500/20 outline-none transition"
                          />
                          {savingPriceId === product.id && <Loader2 className="h-4 w-4 animate-spin text-forest-600 absolute right-2 top-1/2 -translate-y-1/2" />}
                          {savedPriceId === product.id && <Check className="h-4 w-4 text-green-600 absolute right-2 top-1/2 -translate-y-1/2" />}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${product.is_available ? "bg-green-100 text-green-700" : "bg-red-50 text-red-600"}`}>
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
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Form */}
      <div id="product-form" className="pt-8 border-t border-neutral-200">
        <div className="max-w-2xl mx-auto rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-neutral-800 flex items-center gap-2">
              {editingId ? <Edit className="h-5 w-5 text-forest-600" /> : <Plus className="h-5 w-5 text-forest-600" />}
              {editingId ? "Edit Product Details" : "Add New Product"}
            </h2>
            {editingId && (
              <button onClick={resetForm} className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1 bg-red-50 px-3 py-1.5 rounded-lg">
                <X className="h-4 w-4" /> Cancel Edit
              </button>
            )}
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-neutral-700">Category *</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 outline-none focus:border-forest-500">
                  <option value="">Select...</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-neutral-700">Product Name *</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 outline-none focus:border-forest-500" placeholder="e.g. Green Capsicum" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
               <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">MOQ</label>
                  <input type="number" min="1" value={moq} onChange={(e) => setMoq(e.target.value)} required className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 outline-none focus:border-forest-500" />
               </div>
               <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">Unit</label>
                  <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 outline-none focus:border-forest-500">
                    <option value="kg">kg</option>
                    <option value="box">box</option>
                  </select>
               </div>
               <div>
                  <label className="mb-1 block text-sm font-medium text-neutral-700">Default Base Price (₹)</label>
                  <input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} required className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 outline-none focus:border-forest-500" />
               </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-neutral-700">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full rounded-lg border border-neutral-300 px-4 py-2.5 outline-none focus:border-forest-500" placeholder="Short description..." />
            </div>

            <div className="flex items-center gap-2 bg-neutral-50 p-4 rounded-lg border border-neutral-200">
              <input type="checkbox" id="stock" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} className="h-5 w-5 rounded border-neutral-300 text-forest-600 focus:ring-forest-500 cursor-pointer" />
              <label htmlFor="stock" className="text-sm font-bold text-neutral-900 cursor-pointer select-none">Show this product in Catalogue (In Stock)</label>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-700">Product Image</label>
              <label className="flex-1 cursor-pointer bg-neutral-50 border border-neutral-300 border-dashed rounded-lg p-4 text-center text-sm text-neutral-500 hover:bg-neutral-100 transition">
                <ImageIcon className="h-6 w-6 mx-auto mb-2 text-neutral-400" />
                {imageFile ? imageFile.name : existingImageUrl ? "Change Current Image" : "Click to upload"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
              </label>
              {existingImageUrl && !imageFile && <img src={existingImageUrl} alt="Current" className="mt-3 h-16 w-16 object-cover rounded border" />}
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full flex justify-center items-center gap-2 rounded-lg bg-forest-600 py-3.5 text-base font-bold text-white hover:bg-forest-700 disabled:opacity-70 mt-4">
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
              {isSubmitting ? "Saving..." : editingId ? "Update Details" : "Add New Product"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}