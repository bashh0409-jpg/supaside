"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import CloseButton from "../components/CloseButton";
import { useDialogBehavior } from "../lib/useDialogBehavior";

gsap.registerPlugin(useGSAP);

type ProductModalProps = {
  children: ReactNode;
};

export default function ProductModal({ children }: ProductModalProps) {
  const router = useRouter();
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const closingRef = useRef(false);

  const closeModal = useCallback(() => {
    if (closingRef.current) {
      return;
    }

    closingRef.current = true;
    const timeline = timelineRef.current;
    if (timeline) {
      timeline.reverse();
    } else {
      router.back();
    }
  }, [router]);

  useGSAP(
    () => {
      const modal = modalRef.current;
      const backdrop = backdropRef.current;
      const panel = panelRef.current;
      const closeButton = closeButtonRef.current;
      if (!modal || !backdrop || !panel || !closeButton) {
        return;
      }

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const duration = reduceMotion ? 0 : 0.7;
      gsap.set(modal, { autoAlpha: 1 });
      gsap.set(backdrop, { autoAlpha: 0 });
      gsap.set(panel, { autoAlpha: 0, yPercent: 100 });
      gsap.set(closeButton, { autoAlpha: 0 });

      const timeline = gsap.timeline({
        paused: true,
        onReverseComplete: () => router.back(),
      });
      timeline.to(
        backdrop,
        {
          autoAlpha: 1,
          duration: reduceMotion ? 0 : 0.35,
          ease: "power1.out",
        },
        0,
      );
      timeline.to(
        panel,
        { autoAlpha: 1, duration, ease: "power4.out", yPercent: 0 },
        0,
      );
      timeline.to(
        closeButton,
        { autoAlpha: 1, duration: reduceMotion ? 0 : 0.3 },
        0.1,
      );
      timelineRef.current = timeline;
      timeline.play();
    },
    { scope: modalRef },
  );

  useDialogBehavior(true, closeModal, closeButtonRef);

  return (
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
      <CloseButton onClose={closeModal} buttonRef={closeButtonRef} />
    </div>
  );
}
