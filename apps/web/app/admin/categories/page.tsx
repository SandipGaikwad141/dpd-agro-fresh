"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Plus, Loader2 } from "lucide-react";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");

  const supabase = createClient();

  // Fetch categories on load
  const fetchCategories = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching categories:", error);
      setError(error.message);
    } else {
      setCategories(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Auto-generate slug from name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    // Convert to lowercase, replace spaces with hyphens, remove special chars
    const generatedSlug = newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    setSlug(generatedSlug);
  };

  // Add new category
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const { error } = await supabase.from("categories").insert([
      { name, slug, description },
    ]);

    if (error) {
      setError(error.message);
    } else {
      // Clear form and reload list
      setName("");
      setSlug("");
      setDescription("");
      await fetchCategories();
    }
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-forest-700">Categories</h1>
        <p className="mt-2 text-neutral-600">
          Manage the product categories shown on your website and mobile app.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 border border-red-100">
          {error}
          {error.includes("row-level security") && (
            <p className="mt-2 font-bold">
              Note: Make sure your user role is set to 'admin' in the Supabase profiles table!
            </p>
          )}
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-3">
        {/* Add Category Form */}
        <div className="md:col-span-1">
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-neutral-800 flex items-center gap-2">
              <Plus className="h-5 w-5 text-forest-600" />
              Add Category
            </h2>
            <form onSubmit={handleAddCategory} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-neutral-700">
                  Category Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={handleNameChange}
                  required
                  className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-neutral-900 focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
                  placeholder="e.g. Exotic Vegetables"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-neutral-700">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  required
                  className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-4 py-2 text-neutral-600 focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
                  placeholder="exotic-vegetables"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-neutral-700">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-neutral-300 px-4 py-2 text-neutral-900 focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-500/20"
                  placeholder="Brief description..."
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center items-center gap-2 rounded-lg bg-forest-600 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-700 disabled:opacity-70"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {isSubmitting ? "Saving..." : "Save Category"}
              </button>
            </form>
          </div>
        </div>

        {/* Categories List */}
        <div className="md:col-span-2">
          <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-neutral-500">Loading categories...</div>
            ) : categories.length === 0 ? (
              <div className="p-8 text-center text-neutral-500">
                No categories found. Add your first category!
              </div>
            ) : (
              <table className="w-full text-left text-sm text-neutral-600">
                <thead className="bg-neutral-50 text-xs uppercase text-neutral-500 border-b border-neutral-200">
                  <tr>
                    <th className="px-6 py-4 font-medium">Name</th>
                    <th className="px-6 py-4 font-medium">Slug</th>
                    <th className="px-6 py-4 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {categories.map((category) => (
                    <tr key={category.id} className="hover:bg-neutral-50">
                      <td className="px-6 py-4 font-medium text-neutral-900">
                        {category.name}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs">
                        {category.slug}
                      </td>
                      <td className="px-6 py-4 truncate max-w-xs">
                        {category.description || "-"}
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