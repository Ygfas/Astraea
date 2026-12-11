"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";
import { useLatest } from "@/hooks/useLatest";
import { ORIENTATION_LABELS } from "@/lib/reading.mjs";
import { FlipCard } from "./FlipCard";

export function ReadingTable({
  entries,
  spread,
  stage,
  activeIndex = 0,
  onSelect,
  onRevealed,
}) {
  const rootRef = useRef(null);
  const revealedRef = useRef(false);
  const onRevealedRef = useLatest(onRevealed);

  useGSAP(
    () => {
      if (stage !== "reveal") return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline({
          onComplete: () => {
            gsap.utils.toArray(".flip-inner").forEach((element) => {
              element.dataset.revealed = "true";
            });
            gsap.set(".flip-inner", { clearProps: "transform" });
            if (revealedRef.current) return;
            revealedRef.current = true;
            onRevealedRef.current?.();
          },
        });
        timeline
          .to(".flip-inner", {
            rotateY: 180,
            duration: 0.82,
            stagger: 0.12,
            ease: "power2.inOut",
          })
          .from(
            ".table-label",
            {
              autoAlpha: 0,
              y: 8,
              duration: 0.35,
              stagger: 0.08,
              ease: "power2.out",
            },
            "<0.2",
          );
        return () => timeline.kill();
      });
      media.add("(prefers-reduced-motion: reduce)", () => {
        gsap.utils.toArray(".flip-inner").forEach((element) => {
          element.dataset.revealed = "true";
        });
        if (!revealedRef.current) {
          revealedRef.current = true;
          window.setTimeout(() => onRevealedRef.current?.(), 120);
        }
      });
      return () => media.revert();
    },
    { scope: rootRef, dependencies: [stage] },
  );

  useEffect(() => {
    if (stage !== "reveal") return;
    const timer = window.setTimeout(() => {
      if (revealedRef.current) return;
      revealedRef.current = true;
      gsap.utils.toArray(".flip-inner").forEach((element) => {
        element.dataset.revealed = "true";
      });
      onRevealedRef.current?.();
    }, 2100);
    return () => window.clearTimeout(timer);
  }, [stage, onRevealedRef]);

  const isCompact = stage === "fan";
  const isReading = stage === "reading";

  return (
    <div ref={rootRef} className="w-full">
      <div
        className={cn(
          "reading-rail mx-auto flex w-full items-start justify-start gap-3 overflow-x-auto px-1 pb-2 sm:justify-center sm:gap-5",
          isReading && "snap-x snap-mandatory",
        )}
      >
        {spread.positions.map((position, index) => {
          const entry = entries[index];
          const card = entry ? (
            <FlipCard
              entry={entry}
              revealed={stage === "reading"}
              priority={isReading && index === 0}
              className={cn(
                isCompact ? "slot-card" : "table-card table-card-lg",
                "transition-transform duration-200",
                isReading && activeIndex === index
                  ? "scale-[1.035]"
                  : "scale-100",
              )}
              sizes={
                isCompact
                  ? "(max-width: 640px) 18vw, 90px"
                  : "(max-width: 768px) 30vw, 170px"
              }
            />
          ) : (
            <div
              className={cn(
                "slot-empty flex items-center justify-center",
                isCompact ? "slot-card" : "table-card table-card-lg",
              )}
              aria-hidden="true"
            >
              <span className="text-[0.62rem] tabular-nums text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
          );

          return (
            <div
              key={position.id}
              className={cn(
                "flex flex-none snap-center flex-col items-center gap-2.5",
              )}
            >
              <div data-slot={index} className="relative">
                {entry && (isReading || stage === "reveal") ? (
                  <button
                    type="button"
                    onClick={() => onSelect?.(index)}
                    disabled={stage === "reveal"}
                    aria-label={`${position.label}: ${entry.card.name}, ${
                      ORIENTATION_LABELS[entry.orientation]
                    }`}
                    aria-current={
                      isReading && activeIndex === index ? "true" : undefined
                    }
                    className={cn(
                      "block rounded-[0.4rem] transition-[transform,opacity] duration-200",
                      isReading && activeIndex === index
                        ? "scale-[1.03] opacity-100"
                        : "scale-100 opacity-65 hover:opacity-100",
                    )}
                  >
                    {card}
                  </button>
                ) : (
                  card
                )}
              </div>
              <div className="table-label flex flex-col items-center gap-0.5">
                <span className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">
                  {position.label}
                </span>
                {!isCompact && entry ? (
                  <span className="max-w-[9rem] truncate text-center text-[0.66rem] text-muted">
                    {entry.card.name}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ReadingTable;
