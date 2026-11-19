"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, MapPin } from "lucide-react";
import { useWishlist } from "@/lib/wishlist/WishlistContext";
import { useState, useEffect } from "react";

function getFallbackImage(name: string) {
  const n = name.toLowerCase();
  if (n.includes("capsicum") || n.includes("pepper")) return "https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&q=80&w=400";
  if (n.includes("broccoli")) return "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&q=80&w=400";
  return "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=400";
}

export default function ProductCard({ product }: { product: any }) {
  const { wishlist, toggleWishlist } = useWishlist();
  const [isMounted, setIsMounted] = useState(false);

  // Prevent hydration errors with localStorage
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const isLiked = isMounted && wishlist.includes(product.id);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl bg-white border border-neutral-200 hover:shadow-lg transition duration-300">
      
      {/* Heart Button */}
      <button 
        onClick={(e) => {
          e.preventDefault(); // Prevents the Link from triggering
          toggleWishlist(product.id);
        }}
        className="absolute top-3 right-3 z-20 p-2 bg-white/90 rounded-full shadow-sm backdrop-blur-sm hover:scale-110 transition"
      >
        <Heart 
          className={`h-5 w-5 transition-colors ${isLiked ? "fill-red-500 text-red-500" : "text-neutral-400"}`} 
        />
      </button>

      <Link href={`/products/${product.slug}`} className="flex flex-col h-full">
        <div className="relative aspect-square overflow-hidden bg-neutral-100">
          <Image 
            src={product.image_url || getFallbackImage(product.name)} 
            alt={product.name} 
            fill 
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw" 
            className="object-cover transition duration-500 group-hover:scale-105" 
          />
          <div className="absolute top-2 left-2 rounded bg-white/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-forest-700 shadow-sm backdrop-blur-sm">
            {product.categories?.name || "Produce"}
          </div>
        </div>
        
        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-semibold text-neutral-900 group-hover:text-forest-600 transition line-clamp-1">
            {product.name}
          </h3>
          <div className="mt-1 flex items-center text-xs text-neutral-500">
            <MapPin className="mr-1 h-3 w-3" />
            {product.origin || "India"}
          </div>
          <div className="mt-3 flex flex-wrap gap-1">
            <span className="rounded bg-neutral-100 px-2 py-1 text-[10px] font-medium text-neutral-600">
              MOQ: {product.min_order_quantity} {product.unit}
            </span>
          </div>
          
          {/* Button Bottom */}
          <div className="mt-auto pt-4">
            <div className="w-full rounded-lg border-2 border-forest-600 py-2 text-center text-sm font-bold text-forest-700 group-hover:bg-forest-600 group-hover:text-white transition">
              Request Quote
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}