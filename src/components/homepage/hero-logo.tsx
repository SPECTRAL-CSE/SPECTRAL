"use client";

import * as React from "react";
import Image from "next/image";
import gsap from "gsap";

const PECTRAL_LETTERS = [
  { char: "P", src: "/images/2_P.png" },
  { char: "E", src: "/images/3_E.png" },
  { char: "C", src: "/images/4_C.png" },
  { char: "T", src: "/images/5_T.png" },
  { char: "R", src: "/images/6_R.png" },
  { char: "A", src: "/images/7_A.png" },
  { char: "L", src: "/images/8_L.png" },
];

export function HeroLogo() {
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const letters = gsap.utils.toArray<HTMLElement>(".logo-letter-item");
      const letterS = container.querySelector<HTMLElement>(".logo-letter-s");
      const shimmer = container.querySelector<HTMLElement>(".logo-s-shimmer");

      if (reduced) {
        gsap.set(letters, { opacity: 1, scale: 1 });
        if (letterS) {
          gsap.set(letterS, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" });
        }
        return;
      }

      gsap.set(letters, { opacity: 0, scale: 0.94, y: 6 });
      if (letterS) {
        // Hidden from the right so S reveals left-to-right
        gsap.set(letterS, { opacity: 1, clipPath: "inset(0% 100% 0% 0%)" });
      }
      if (shimmer) {
        gsap.set(shimmer, { xPercent: -120, opacity: 0 });
      }

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.8 });

      // 1. S + its upper rainbow arc sweep continuously left-to-right with zero pause
      if (letterS) {
        tl.to(letterS, {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 2.0,
          ease: "power1.inOut",
        });
      }

      // 2. P -> E -> C -> T -> R -> A -> L glide in smoothly in sync with the arc
      tl.to(
        letters,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.2,
          ease: "power3.out",
        },
        0.28
      );

      // 4. 7.0-8.0s: Subtle light shimmer travelling once across the rainbow ribbon, then freeze
      if (shimmer) {
        tl.to(shimmer, {
          opacity: 0.65,
          duration: 0.15,
          ease: "none",
        }).to(shimmer, {
          xPercent: 220,
          opacity: 0,
          duration: 0.85,
          ease: "power1.inOut",
        });
      }
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative inline-block overflow-visible py-2 dark:rounded-xl dark:bg-white/95 dark:px-5 dark:py-3"
      aria-label="SPECTRAL"
      role="img"
    >
      {/* P -> E -> C -> T -> R -> A -> L row, equal-sized square cells */}
      <div className="relative flex items-end gap-0.5 pl-8 pt-5 sm:gap-1.5 sm:pl-14 sm:pt-8 md:pl-16 md:pt-9">
        {PECTRAL_LETTERS.map((item) => (
          <div
            key={item.char}
            className="logo-letter-item relative h-8 w-8 shrink-0 opacity-0 will-change-transform sm:h-14 sm:w-14 md:h-16 md:w-16"
          >
            <Image
              src={item.src}
              alt={item.char}
              width={110}
              height={110}
              unoptimized
              className="h-full w-full object-fill mix-blend-multiply"
              priority
            />
          </div>
        ))}
      </div>

      {/* Rainbow S + Arc drawn from RIGHT to LEFT */}
      <div className="logo-letter-s pointer-events-none absolute -bottom-2 -right-4 left-0 top-3 z-10 overflow-hidden mix-blend-multiply opacity-0 dark:inset-x-5 dark:top-3">
        <Image
          src="/images/1_S.png"
          alt="S"
          width={640}
          height={180}
          unoptimized
          className="h-full w-full object-fill"
          priority
        />
        <div
          aria-hidden="true"
          className="logo-s-shimmer pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-0"
        />
      </div>
    </div>
  );
}
