"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useLatest } from "@/hooks/useLatest";
import { CardBack } from "./CardBack";

const stack = Array.from({ length: 7 }, (_, index) => index);

export function ShuffleStage({ onDone, spread }) {
  const rootRef = useRef(null);
  const doneRef = useRef(false);
  const onDoneRef = useLatest(onDone);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray(".shuffle-card");
        gsap.set(cards, {
          x: (index) => (index - 3) * 1.5,
          y: (index) => (index - 3) * -1,
          rotation: (index) => (index - 3) * 1.1,
          zIndex: (index) => index + 1,
          transformOrigin: "50% 100%",
        });

        const timeline = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          onComplete: () => {
            if (doneRef.current) return;
            doneRef.current = true;
            onDoneRef.current?.();
          },
        });

        timeline
          .to(cards, {
            x: (index) => (index < 3 ? -58 : 58),
            rotation: (index) => (index < 3 ? -13 : 13),
            duration: 0.28,
            stagger: 0.012,
          })
          .to(
            cards,
            {
              x: (index) => (index % 2 === 0 ? -26 : 26),
              y: (index) => (index - 3) * 1.4,
              rotation: (index) => (index % 2 === 0 ? -7 : 7),
              duration: 0.2,
              stagger: 0.018,
            },
            "-=0.05",
          )
          .to(cards, {
            x: (index) => (index % 2 === 0 ? 22 : -22),
            rotation: (index) => (index % 2 === 0 ? 6 : -6),
            duration: 0.2,
            stagger: 0.018,
          })
          .to(cards, {
            x: (index) => (index - 3) * 1.2,
            y: (index) => (index - 3) * -0.8,
            rotation: 0,
            duration: 0.36,
            ease: "power3.out",
          })
          .to(
            ".shuffle-aura",
            { scale: 1.12, opacity: 0.45, duration: 0.24, yoyo: true, repeat: 1 },
            "-=0.2",
          )
          .to(cards, {
            y: (index) => -10 - index * 1.5,
            duration: 0.26,
            ease: "power2.out",
          });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(
      () => {
        if (doneRef.current) return;
        doneRef.current = true;
        onDoneRef.current?.();
      },
      reduced ? 220 : 1800,
    );
    return () => window.clearTimeout(timer);
  }, [onDoneRef]);

  return (
    <div
      ref={rootRef}
      className="flex min-h-[62svh] flex-col items-center justify-center py-10"
    >
      <p
        className="text-[0.68rem] uppercase tracking-[0.22em] text-gold"
        role="status"
      >
        Ngocok 78 kartu
      </p>
      <h2 className="mt-4 font-display text-[clamp(1.7rem,4vw,2.5rem)] text-ink">
        Tarik napas.
      </h2>
      <p className="mt-2 text-sm text-muted">
        Lagi diacak buat bentangan {spread.name.toLowerCase()}.
      </p>

      <div className="relative mt-12 h-[19rem] w-[12rem]">
        <div className="shuffle-aura absolute left-1/2 top-1/2 h-[17rem] w-[13rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold opacity-25" />
        {stack.map((index) => (
          <div key={index} className="shuffle-card absolute inset-0">
            <CardBack />
          </div>
        ))}
      </div>
    </div>
  );
}

export default ShuffleStage;
