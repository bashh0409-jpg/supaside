"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { HiOutlineShoppingBag } from "react-icons/hi";
import { TbShoppingBagPlus } from "react-icons/tb";
import CloseButton from "../components/CloseButton";
import { useBottomSheetAnimation } from "../lib/useBottomSheetAnimation";
import { useDialogBehavior } from "../lib/useDialogBehavior";

type ProductModalProps = {
  children: ReactNode;
  onClose: () => void;
};

export default function ProductModal({
  children,
  onClose,
}: ProductModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);

  const timelineRef = useBottomSheetAnimation({
    open: true,
    scope: modalRef,
    modalRef,
    backdropRef,
    panelRef,
    closeButtonRef,
    controlsRef: actionsRef,
    onReverseComplete: onClose,
  });

  const closeModal = useCallback(() => {
    if (closingRef.current) {
      return;
    }

    closingRef.current = true;
    const timeline = timelineRef.current;
    if (timeline) {
      timeline.reverse();
    } else {
      onClose();
    }
  }, [onClose, timelineRef]);

  useDialogBehavior(true, closeModal, closeButtonRef);

  return (
    <>
      <div
        ref={modalRef}
        className="invisible fixed inset-0 z-[1200] flex items-end justify-center"
      >
        <button
          ref={backdropRef}
          type="button"
          aria-label="Dismiss product modal"
          onClick={closeModal}
          className="absolute inset-0 cursor-default bg-black/10 p-0 backdrop-blur-md"
        />
        <section
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Product modal"
          data-lenis-prevent
          className="relative z-10 h-[95vh] max-h-[95vh] w-full overflow-y-auto rounded-t-md bg-white text-zinc-950 shadow-2xl"
        >
          {children}
        </section>
      </div>
      <div
        ref={actionsRef}
        className="fixed bottom-4 right-4 z-[1201] flex items-center justify-end gap-1 rounded-xl bg-black/40 p-1 backdrop-blur-md"
      >
        <button
          type="button"
          disabled
          aria-label="Add to cart"
          className="flex h-14 aspect-square cursor-not-allowed items-center justify-center rounded-lg bg-zinc-700 text-white"
        >
          <TbShoppingBagPlus aria-hidden="true" size={22} />
        </button>
       
        <CloseButton
          onClose={closeModal}
          buttonRef={closeButtonRef}
          ariaLabel="Close product modal"
          inline
        />
      </div>
    </>
  );
}
