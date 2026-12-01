"use client";

import { useState } from "react";
import { sampleProducts } from "../lib/products";
import EmptyProductModal from "../products/EmptyProductModal";
import ProductModal from "../products/ProductModal";
import ProductCard from "./ProductCard";

export default function ProductCatalog() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div
        id="products"
        className="min-h-screen w-full grid grid-cols-5 gap-3 p-4"
      >
        {sampleProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onOpen={() => setModalOpen(true)}
          />
        ))}
      </div>
      {modalOpen && (
        <ProductModal onClose={() => setModalOpen(false)}>
          <EmptyProductModal />
        </ProductModal>
      )}
    </>
  );
}
