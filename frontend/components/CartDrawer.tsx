"use client";

import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import CartItem from "./CartItem";
import CloseButton from "./CloseButton";
import { useCart } from "../lib/cart-context";
import { getSampleProduct, sampleUkSizes } from "../lib/products";
import { formatPrice } from "../lib/pricing";
import { useBottomSheetAnimation } from "../lib/useBottomSheetAnimation";
import { useDialogBehavior } from "../lib/useDialogBehavior";
import { TbCreditCardPay } from "react-icons/tb";
import { FaApplePay } from "react-icons/fa6";
import { HiOutlineShoppingBag } from "react-icons/hi";


type CartDrawerProps = {
  open: boolean;
  onClose: () => void;
};

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const {
    itemCount,
    lines,
    removeItem,
    storageError,
    totalCents,
    updateQuantity,
  } = useCart();
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);
  const timelineRef = useBottomSheetAnimation({
    open,
    scope: modalRef,
    modalRef,
    backdropRef,
    panelRef,
    closeButtonRef,
    controlsRef: actionsRef,
    onReverseComplete: () => {
      gsap.set(modalRef.current, { autoAlpha: 0 });
      onClose();
    },
  });

  useEffect(() => {
    if (open) {
      closingRef.current = false;
    }
  }, [open]);

  const closeCart = useCallback(() => {
    if (closingRef.current) {
      return;
    }

    closingRef.current = true;
    if (timelineRef.current) {
      timelineRef.current.reverse();
    } else {
      onClose();
    }
  }, [onClose, timelineRef]);

  useDialogBehavior(open, closeCart, closeButtonRef);

  return (
    <div
      ref={modalRef}
      className={`invisible fixed inset-0 z-[1200] flex items-end justify-center ${
        open ? "pointer-events-auto" : "pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      <button
        ref={backdropRef}
        type="button"
        aria-label="Close cart"
        onClick={closeCart}
        className="absolute inset-0 cursor-default bg-black/10 p-0 backdrop-blur-md"
      />

      <section
        ref={panelRef}
        id="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        data-lenis-prevent
        className="relative z-10 flex h-[95vh] max-h-[95vh] w-full flex-col overflow-hidden rounded-t-md bg-white px-4 pb-10 text-zinc-950 shadow-2xl sm:px-6"
      >
        <header className="relative flex w-full shrink-0 items-center justify-between gap-4">
          <h2 id="cart-drawer-title" className="sr-only">
            Shopping cart
          </h2>
          <div className="flex min-w-0 items-center justify-start gap-4 overflow-x-auto capitalize">
            <HiOutlineShoppingBag size={20} />{" "}

          </div>
          <span className="absolute left-1/2 -translate-x-1/2 text-sm font-semibold">
            <Image
              src="/logo.jpg"
              alt="Supaside"
              width={24}
              height={24}
              className="ml-2 h-6 w-6 object-contain"
            />
          </span>
          <div className="flex shrink-0 items-center gap-4 p-2 text-right text-sm font-semibold sm:gap-8">
            <p className="min-w-[2rem] capitalize text-right">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </p>
            <p className="min-w-[2rem] text-right">{formatPrice(totalCents)}</p>
          </div>
        </header>

        {storageError && (
          <p
            role="alert"
            className="mt-4 rounded bg-red-50 p-3 text-xs text-red-700"
          >
            {storageError}
          </p>
        )}

        <div className="mt-20 grid  min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto sm:grid-cols-3">
          <figure className="hidden sm:block">
            <Image
              src="/logo.jpg"
              alt="Supaside"
              width={200}
              height={250}
              className="aspect-[4/5] w-50 object-cover"
            />
          </figure>
          <div className="col-span-1  flex min-h-0 min-w-0 flex-col sm:col-span-2">
            <div className="min-h-0 flex-1 overflow-y-auto">
              {lines.length === 0 ? (
                <span className="flex flex-col gap-2 capitalize h-full items-center justify-center rounded p-20 text-center text-xs font-semibold border border-dashed border-zinc-300 text-zinc-400">
                  Your cart is empty.
                  <Link
                    href="/products"
                    className="cursor-pointer p-1 px-2 text-black bg-black/10 rounded-full hover:bg-black/20 transition-colors duration-200"
                  >
                    Shop Now
                  </Link>
                </span>
              ) : (
                lines.map((line) => {
                  const product = getSampleProduct(line.productId);

                  return (
                    <CartItem
                      key={`${line.productId}-${line.size}`}
                      product={product}
                      size={line.size}
                      quantity={line.quantity}
                      isAvailable={sampleUkSizes.some(
                        (option) =>
                          option.size === line.size && option.available,
                      )}
                      onQuantityChange={(quantity) =>
                        updateQuantity(line.productId, line.size, quantity)
                      }
                      onRemove={() => removeItem(line.productId, line.size)}
                    />
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>
      <div
        ref={actionsRef}
        className="absolute bottom-8 right-8 z-[1201] flex items-center justify-end gap-1 rounded-xl bg-black/40 p-1 backdrop-blur-md"
      >
        <button
          type="button"
          className="flex h-14 hidden aspect-square cursor-pointer items-center justify-center gap-2 rounded-lg bg-black  text-sm font-semibold uppercase text-white"
        >
          <FaApplePay aria-hidden="true" size={34} />
        </button>
        {lines.length === 0 ? (
          <button
            type="button"
            disabled
            aria-label="Go to checkout"
            className="flex h-14 aspect-square cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-zinc-700 text-sm font-semibold uppercase text-white"
          >
            <TbCreditCardPay aria-hidden="true" size={20} />
          </button>
        ) : (
          <Link
            href="/checkout"
            onClick={closeCart}
            aria-label="Go to checkout"
            className="flex h-14 aspect-square cursor-pointer items-center justify-center gap-2 rounded-lg bg-black text-sm font-semibold uppercase text-white"
          >
            <TbCreditCardPay aria-hidden="true" size={20} />
          </Link>
        )}
        <CloseButton
          onClose={closeCart}
          buttonRef={closeButtonRef}
          ariaLabel="Close cart"
          inline
        />
      </div>
    </div>
  );
}
