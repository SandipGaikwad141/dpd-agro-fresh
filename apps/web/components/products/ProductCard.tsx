"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, MapPin, Scale, ArrowUpRight } from "lucide-react";
import { useWishlist } from "@/lib/wishlist/WishlistContext";
import { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  getProductPrimaryImage,
  getLocalizedProductCopy,
} from "@/lib/products/media";

export default function ProductCard({ product }: { product: any }) {
  const { wishlist, toggleWishlist } = useWishlist();
  const { language, t } = useLanguage();
  const [isMounted, setIsMounted] = useState(false);
  const [imgSrc, setImgSrc] = useState(() => getProductPrimaryImage(product));

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setImgSrc(getProductPrimaryImage(product));
  }, [product]);

  const isLiked = isMounted && wishlist.includes(product.id);
  const localized = getLocalizedProductCopy(product, language);
  const unit = product.unit || "kg";
  const moq = Number(product.min_order_quantity) > 0 ? Number(product.min_order_quantity) : 100;
  const categoryLabel =
    product.categories?.slug === "exotic-vegetables"
      ? t("exoticVegetables")
      : product.categories?.name || t("exoticVegetables");

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-hairline bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-forest-600/25 hover:shadow-card-hover">
      {/* Wishlist Button */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        aria-label={isLiked ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur-sm transition-transform duration-200 hover:scale-110 active:scale-95"
      >
        <Heart
          className={`h-4 w-4 transition-colors ${
            isLiked ? "fill-terracotta text-terracotta" : "text-muted"
          }`}
        />
      </button>

      <Link href={`/products/${product.slug}`} className="flex flex-1 flex-col">
        {/* Crisp Full-Frame Studio Image */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F2EB]">
          <Image
            src={imgSrc}
            alt={localized.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            onError={() => setImgSrc("/images/products/button-1.jpg")}
          />
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-forest-900 shadow-sm backdrop-blur-sm">
            {categoryLabel}
          </span>
        </div>

        {/* Clean Card Body */}
        <div className="flex flex-1 flex-col p-5">
          <h3 className="font-display text-xl font-semibold leading-snug text-ink line-clamp-2 group-hover:text-forest-600 transition-colors">
            {localized.name}
          </h3>

          <p className="mt-1.5 text-xs leading-relaxed text-muted line-clamp-2">
            {localized.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-muted">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-leaf-600" />
              {product.origin || "India"}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-forest-900">
              <Scale className="h-3.5 w-3.5 text-forest-600" />
              {t("moq")}: {moq} {unit}
            </span>
          </div>

          <div className="mt-auto pt-5">
            <div className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest-600 px-4 py-2.5 text-sm font-semibold text-white transition-all duration-200 group-hover:bg-forest-900 group-hover:shadow-md">
              <span>{t("requestQuote")}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
