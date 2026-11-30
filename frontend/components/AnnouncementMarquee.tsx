"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import localFont from "next/font/local";

gsap.registerPlugin(useGSAP);

const sagittaireBold = localFont({
  src: "../../public/font/Sagittaire-Display-Bold-Trial-BF659389935c225.otf",
  weight: "700",
  style: "normal",
});

type AnnouncementMarqueeProps = {
  messages: readonly string[];
  duration?: number;
  className?: string;
  messageClassName?: string;
  ariaHidden?: boolean;
};

export default function AnnouncementMarquee({
  messages,
  duration = 42,
  className = "",
  messageClassName = "whitespace-nowrap pr-8",
  ariaHidden = false,
}: AnnouncementMarqueeProps) {
  const marqueeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (
        !marqueeRef.current ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      gsap.to(marqueeRef.current, {
        xPercent: -50,
        duration,
        ease: "none",
        repeat: -1,
      });
    },
    { dependencies: [duration], scope: marqueeRef, revertOnUpdate: true },
  );

  return (
    <div
      aria-hidden={ariaHidden}
      className={`${sagittaireBold.className} w-full overflow-hidden ${className}`}
    >
      <span className="sr-only">{messages.join(" ")}</span>
      <div ref={marqueeRef} className="flex h-full w-max items-center">
        {[0, 1].map((group) => (
          <div
            key={group}
            aria-hidden="true"
            className="flex shrink-0 items-center"
          >
            {Array.from({ length: messages.length * 4 }, (_, index) => (
              <span key={index} className={messageClassName}>
                {messages[index % messages.length]}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
