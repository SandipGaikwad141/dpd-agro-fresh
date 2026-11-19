"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useWishlist } from "@/lib/wishlist/WishlistContext";
import ProductCard from "@/components/products/ProductCard";
import { Heart, Loader2 } from "lucide-react";
import Link from "next/link";

export default function WishlistPage() {
  const { wishlist } = useWishlist();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchWishlistProducts = async () => {
      setLoading(true);
      if (wishlist.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select(`
          id, name, name_hi, name_mr, slug, packaging, min_order_quantity, unit, origin, image_url, 
          categories ( name, name_hi, name_mr )
        `)
        .in("id", wishlist);

      if (!error && data) {
        setProducts(data);
      }
      setLoading(false);
    };

    fetchWishlistProducts();
  }, [wishlist, supabase]);

  return (
    <div className="bg-neutral-50 min-h-screen py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center gap-3 mb-8">
          <Heart className="h-8 w-8 text-red-500 fill-red-500" />
          <h1 className="text-3xl font-bold text-forest-700">My Wishlist</h1>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
          </div>
        ) : wishlist.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-neutral-200">
            <Heart className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-neutral-900 mb-2">Your wishlist is empty</h2>
            <p className="text-neutral-500 mb-6">Looks like you haven't liked any products yet.</p>
            <Link 
              href="/products" 
              className="inline-block rounded-full bg-forest-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-forest-700"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}