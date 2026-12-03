"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { sampleProducts, type Product } from "../lib/products";
import EmptyProductModal from "../products/EmptyProductModal";
import ProductModal from "../products/ProductModal";
import ProductCard from "./ProductCard";

function getProductSlug(product: Product) {
  return product.id.toLowerCase().replaceAll("_", "-");
}

export default function ProductCatalog() {
  const router = useRouter();

  function openProduct(product: Product) {
    const params = new URLSearchParams(window.location.search);
    params.set("product", getProductSlug(product));
    router.push(`/?${params.toString()}`, { scroll: false });
  }

  return (
    <>
      <div
        id="products"
        className="min-h-screen w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5   gap-1 md:gap-2 p-1 md:p-2 lg:p-4"
      >
        {sampleProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onOpen={() => openProduct(product)}
          />
        ))}
      </div>
      <Suspense fallback={null}>
        <ProductModalFromUrl />
      </Suspense>
    </>
  );
}

function ProductModalFromUrl() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productSlug = searchParams.get("product");
  const selectedProduct = sampleProducts.find(
    (product) => getProductSlug(product) === productSlug,
  );

  function closeModal() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("product");
    const query = params.toString();
    router.replace(query ? `/?${query}` : "/", { scroll: false });
  }

  if (!selectedProduct) {
    return null;
  }

  return (
    <ProductModal onClose={closeModal}>
      <EmptyProductModal />
    </ProductModal>
  );
}
