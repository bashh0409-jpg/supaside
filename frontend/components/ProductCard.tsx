"use client";

import Image from "next/image";
import { useState } from "react";
import { RiBookmarkFill, RiBookmarkLine } from "react-icons/ri";
import type { Product } from "../lib/products";
import { formatPrice, getDiscountPercentage } from "../lib/pricing";

interface ProductCardProps {
  product: Product;
  onOpen: () => void;
}

const ProductCard = ({ product, onOpen }: ProductCardProps) => {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const discountPercentage = getDiscountPercentage(
    product.priceCents,
    product.compareAtPriceCents,
  );

  return (
    <article
      id={`product-${product.id}`}
      data-product-id={product.id}
      className="group flex w-full cursor-pointer flex-col"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-black/10">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`View ${product.name}`}
          className="absolute inset-0 cursor-pointer"
        >
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            unoptimized
            className="object-cover"
          />
        </button>
        <button
          type="button"
          className="absolute hidden bg-black p-1 top-2 right-2 z-10 cursor-pointer transition-opacity duration-200 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 focus-visible:opacity-100"
          aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
          aria-pressed={isBookmarked}
          onClick={() => setIsBookmarked((bookmarked) => !bookmarked)}
        >
          {isBookmarked ? (
            <RiBookmarkFill size={16} className="text-white" />
          ) : (
            <RiBookmarkLine size={16} className="text-white" />
          )}
        </button>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="block px-2 md:p-0 mb-4 w-full cursor-pointer text-left"
      >
        <div className="mt-2  flex flex-col w-full items-cente justify-between ">
          <div className="flex min-w-0 flex-col items-cente">
            {product.isBestSelling && (
              <p className="shrink-0 font-mono uppercase text-xs font-semibold capitalize text-red-400">
                Bestseller
              </p>
            )}{" "}
            <p className="truncate font-mono uppercase text-sm font-semibold capitalize">
              {product.name}
            </p>
          </div>
          <div className="flex shrink-0 items-center ">
            {discountPercentage > 0 && product.compareAtPriceCents && (
              <p className="text-xs hidden font-semibold line-through mute">
                {formatPrice(product.compareAtPriceCents)}
              </p>
            )}
            <p className="text-xs font-semibold">
              {formatPrice(product.priceCents)}
            </p>
          </div>
        </div>
        {discountPercentage > 0 && (
          <p className="mt-1 text-[10px] hidden font-semibold uppercase mute">
            {discountPercentage}% off
          </p>
        )}
      </button>
    </article>
  );
};

export default ProductCard;
