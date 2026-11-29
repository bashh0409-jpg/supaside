"use client";

import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { MdOutlineClose } from "react-icons/md";
import { createSupabaseBrowserClient } from "../lib/supabase/browser";
import { isDeletedUserAuthError } from "../lib/supabase/auth-errors";

gsap.registerPlugin(useGSAP);

type AccountDeletedModalProps = {
  emailFailed: boolean;
};

async function clearDeletedAccountSession(
  supabase: NonNullable<ReturnType<typeof createSupabaseBrowserClient>>,
) {
  const { data, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) {
    console.error("Unable to read the current auth session:", sessionError);
    return;
  }

  if (!data.session) {
    return;
  }

  const { error: userError } = await supabase.auth.getUser();
  if (!userError) {
    return;
  }

  if (!isDeletedUserAuthError(userError)) {
    console.error("Unable to validate the current auth session:", userError);
    return;
  }

  const { error: signOutError } = await supabase.auth.signOut({
    scope: "local",
  });
  if (signOutError) {
    console.error(
      "Unable to clear the deleted account session:",
      signOutError,
    );
  }
}

export default function AccountDeletedModal({
  emailFailed,
}: AccountDeletedModalProps) {
  const router = useRouter();
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const closingRef = useRef(false);

  function closeModal() {
    if (closingRef.current) {
      return;
    }

    closingRef.current = true;
    if (timelineRef.current) {
      timelineRef.current.reverse();
    } else {
      router.replace("/", { scroll: false });
    }
  }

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
        onReverseComplete: () => router.replace("/", { scroll: false }),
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

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      return;
    }

    void clearDeletedAccountSession(supabase).catch((error) => {
      console.error("Unable to clear the deleted account session:", error);
    });
  }, []);

  return (
    <div
      ref={modalRef}
      className="invisible fixed inset-0 z-[1200] flex items-end justify-center"
    >
      <button
        ref={backdropRef}
        type="button"
        aria-label="Close account deletion notice"
        onClick={closeModal}
        className="absolute inset-0 bg-black/10 backdrop-blur-md"
      />
      <button
        ref={closeButtonRef}
        type="button"
        aria-label="Close account deletion notice"
        onClick={closeModal}
        className="absolute bottom-8 right-8 z-[100] flex items-center justify-center rounded-lg bg-black p-4 text-2xl text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <MdOutlineClose aria-hidden="true" />
      </button>
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Account deleted"
        data-lenis-prevent
        className="relative z-10 flex h-[95vh] max-h-[95vh] w-full flex-col overflow-y-auto rounded-t-md bg-white px-4 pb-10 text-zinc-950 shadow-2xl sm:px-6"
      >
        <nav
          aria-label="Main navigation"
          className="relative flex w-full items-center justify-center p-2"
        >
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close account deletion notice"
            className="cursor-pointer"
          >
            <Image
              src="/logo.jpg"
              alt="Supaside"
              width={512}
              height={512}
              priority
              className="ml-2 h-6 w-auto"
            />
          </button>
        </nav>
        <div className="mt-20 flex flex-1 items-center justify-center px-2 text-center">
          <div className="w-full max-w-xs space-y-4">
            <p className="text-sm font-mono font-medium uppercase leading-tight mute">
              Your Supaside account has been permanently deleted.
            </p>
            {emailFailed && (
              <p role="status" className="text-xs font-semibold text-red-600">
                We couldn&apos;t send the confirmation email. Contact
                info@supaside.store if you need help.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
