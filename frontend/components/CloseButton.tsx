"use client";

import type { RefObject } from "react";
import { useRouter } from "next/navigation";
import { BiX } from "react-icons/bi";
import { MdOutlineClose } from "react-icons/md";

type CloseButtonProps = {
  onClose?: () => void;
  buttonRef?: RefObject<HTMLButtonElement | null>;
};

export default function CloseButton({
  onClose,
  buttonRef,
}: CloseButtonProps) {
  const router = useRouter();

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={
        onClose ? "Close product modal" : "Close product page and return home"
      }
      onClick={onClose ?? (() => router.replace("/"))}
      className="absolute fixed bottom-8 right-8 z-[100] flex cursor-pointer items-center justify-center rounded-lg bg-black p-4 text-2xl text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <MdOutlineClose aria-hidden="true" />
    </button>
  );
}
