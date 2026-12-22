"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, MapPin, Scale, ArrowUpRight } from "lucide-react";
import { useWishlist } from "@/lib/wishlist/WishlistContext";
import { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const GENERIC_FALLBACK =
  "https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&q=80&w=600";

function getPackSizes(minOrderQuantity: number | null | undefined, unit: string) {
  const base = Number(minOrderQuantity) > 0 ? Number(minOrderQuantity) : 100;
  const labelUnit = unit || "kg";
  const tiers = base === 100 ? [100, 250, 500] : [base, Math.round(base * 2.5), base * 5];
  return tiers.map((qty) => `${qty} ${labelUnit}`);
}

export default function ProductCard({ product }: { product: any }) {
  const { wishlist, toggleWishlist } = useWishlist();
  const { t } = useLanguage();
  const [isMounted, setIsMounted] = useState(false);
  const [imgSrc, setImgSrc] = useState(product.image_url || GENERIC_FALLBACK);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setImgSrc(product.image_url || GENERIC_FALLBACK);
  }, [product.image_url]);

  const isLiked = isMounted && wishlist.includes(product.id);
  const categoryName = product.categories?.name || "Exotic Vegetables";
  const unit = product.unit || "kg";
  const moq = Number(product.min_order_quantity) > 0 ? Number(product.min_order_quantity) : 100;
  const packSizes = getPackSizes(moq, unit);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-hairline bg-white p-3 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-forest-200 hover:shadow-card-hover">
      {/* Wishlist Toggle */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        aria-label={isLiked ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className="absolute right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-hairline/80 bg-white/95 shadow-sm backdrop-blur-sm transition duration-200 hover:scale-105 hover:border-forest-200"
      >
        <Heart
          className={`h-4 w-4 transition-colors ${
            isLiked ? "fill-terracotta text-terracotta" : "text-muted"
          }`}
        />
      </button>

      <Link href={`/products/${product.slug}`} className="flex flex-1 flex-col">
        {/* Image Tile */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#F7F5F0] via-[#F2F0E9] to-[#E9E6DD] p-4">
          <Image
            src={imgSrc}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-contain p-2 transition-transform duration-500 ease-out group-hover:scale-105"
            onError={() => setImgSrc(GENERIC_FALLBACK)}
          />
          <span className="absolute left-2.5 top-2.5 z-10 rounded-full border border-hairline/80 bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-forest-900 shadow-sm backdrop-blur-sm">
            {categoryName}
          </span>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col px-1.5 pt-4 pb-1">
          <h3 className="font-display text-lg font-semibold leading-snug text-ink line-clamp-2 transition-colors group-hover:text-forest-600">
            {product.name}
          </h3>

          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
            <MapPin className="h-3.5 w-3.5 text-leaf-600 shrink-0" />
            <span className="truncate">{product.origin || "India"}</span>
          </div>

          {/* MOQ + Derived Bulk Pack Sizes */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-forest-100 bg-forest-50 px-2.5 py-1 text-[11px] font-semibold text-forest-900">
              <Scale className="h-3 w-3 text-forest-600" />
              {t("moq")}: {moq} {unit}
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {packSizes.map((size) => (
              <span
                key={size}
                className="rounded-lg border border-hairline bg-cream px-2 py-0.5 text-[11px] font-medium text-muted"
              >
                {size}
              </span>
            ))}
          </div>

          {/* Full-width Green Request Quote Bar */}
          <div className="mt-auto pt-4">
            <div className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 group-hover:bg-forest-900">
              <span>{t("requestQuote")}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
