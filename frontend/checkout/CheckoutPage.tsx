"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "../lib/pricing";
import { useCart } from "../lib/cart-context";
import { getSampleProduct } from "../lib/products";

export default function CheckoutPage() {
  const { itemCount, lines, ready, storageError, totalCents } = useCart();

  return (
    <main className="min-h-screen bg-white px-5 pb-16 pt-8 text-zinc-950 sm:px-8">
      <header className="mb-12 flex items-center justify-between">
        <Link href="/" aria-label="Return to shop">
          <Image
            src="/logo.jpg"
            alt="Supaside"
            width={40}
            height={40}
            className="h-10 w-10 object-contain"
          />
        </Link>
        <Link
          href="/"
          className="text-sm font-semibold uppercase underline underline-offset-4"
        >
          Continue shopping
        </Link>
      </header>

      <div className="mx-auto max-w-3xl">
        <h1 className="mb-8 text-2xl font-semibold">Checkout</h1>

        {storageError && (
          <p role="alert" className="mb-6 rounded bg-red-50 p-3 text-sm text-red-700">
            {storageError}
          </p>
        )}

        {!ready ? (
          <p role="status" className="text-sm">
            Loading your cart…
          </p>
        ) : lines.length === 0 ? (
          <section className="space-y-4">
            <p className="text-sm">Your cart is empty.</p>
            <Link
              href="/"
              className="inline-flex bg-black px-5 py-3 text-sm font-semibold uppercase text-white"
            >
              Return to shop
            </Link>
          </section>
        ) : (
          <div className="grid gap-12 md:grid-cols-[1fr_16rem]">
            <section aria-labelledby="checkout-items-title">
              <h2
                id="checkout-items-title"
                className="mb-4 text-sm font-semibold uppercase"
              >
                Order summary
              </h2>
              <ul className="divide-y divide-zinc-200">
                {lines.map((line) => {
                  const product = getSampleProduct(line.productId);

                  return (
                    <li
                      key={`${line.productId}-${line.size}`}
                      className="flex items-center gap-4 py-4"
                    >
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-zinc-100">
                        <Image
                          src={product.imageUrl}
                          alt={product.name}
                          fill
                          sizes="64px"
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {product.name}
                        </p>
                        <p className="mt-1 text-xs text-zinc-600">
                          UK {line.size} · Qty {line.quantity}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold">
                        {formatPrice(product.priceCents * line.quantity)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </section>

            <aside className="h-fit space-y-4 border-t border-zinc-200 pt-4 md:border-t-0 md:pt-0">
              <div className="flex justify-between text-sm">
                <span>{itemCount} items</span>
                <span className="font-semibold">{formatPrice(totalCents)}</span>
              </div>
              <p className="text-xs leading-relaxed text-zinc-600">
                Payment processing is not configured yet. Your order has not
                been placed.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}