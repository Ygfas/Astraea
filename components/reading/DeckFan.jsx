"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";
import { CardBack } from "./CardBack";

export function DeckFan({ cards, onPick, disabled = false, className }) {
  const rootRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".fan-card", {
          autoAlpha: 0,
          y: 26,
          scale: 0.94,
          duration: 0.55,
          stagger: { each: 0.035, from: "center" },
          ease: "power3.out",
        });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  function resetDrag(element) {
    gsap.to(element, {
      y: 0,
      rotation: 0,
      scale: 1,
      duration: 0.34,
      ease: "power3.out",
    });
  }

  function handlePointerDown(event, index) {
    if (disabled) return;
    if (event.button !== undefined && event.button !== 0) return;
    dragRef.current = {
      index,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      element: event.currentTarget,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    if (!drag || disabled) return;

    const dy = event.clientY - drag.startY;
    const dx = event.clientX - drag.startX;

    if (!drag.active && (Math.abs(dy) > 6 || Math.abs(dx) > 6)) {
      drag.active = true;
    }

    if (!drag.active) return;

    gsap.set(drag.element, {
      y: Math.min(0, dy),
      rotation: dx * 0.025,
      scale: 1.035,
    });
  }

  function handlePointerUp(event) {
    const drag = dragRef.current;
    if (!drag || disabled) return;
    const dy = event.clientY - drag.startY;
    const element = drag.element;
    dragRef.current = null;

    if (!drag.active) return;

    suppressClickRef.current = true;
    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 80);

    if (dy < -52) {
      onPick(drag.index, element);
      return;
    }

    resetDrag(element);
  }

  function handlePointerCancel() {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.active) resetDrag(drag.element);
  }

  function handleClick(event, index) {
    if (disabled || suppressClickRef.current) return;
    onPick(index, event.currentTarget);
  }

  const count = cards.length;
  const midpoint = (count - 1) / 2;

  return (
    <div ref={rootRef} className={cn("fan-stage", className)}>
      <div className="fan-pivot">
        {cards.map((card, index) => {
          const t = midpoint === 0 ? 0 : (index - midpoint) / midpoint;
          const x = `calc(${t} * var(--fan-spread))`;
          const y = `calc((1 - ${t * t}) * var(--fan-lift))`;
          const angle = `calc(${t} * var(--fan-angle-max))`;
          return (
            <div
              key={card.id}
              className="fan-slot"
              data-fan-slot
              data-fan-index={index}
              style={{
                "--fan-x": x,
                "--fan-y": y,
                "--fan-angle": angle,
                zIndex: index + 10,
              }}
            >
              <button
                type="button"
                className="fan-card"
                data-fan-card
                data-fan-index={index}
                aria-label={`Kartu tertutup ${index + 1} dari ${count}`}
                aria-disabled={disabled || undefined}
                onClick={(event) => handleClick(event, index)}
                onPointerDown={(event) => handlePointerDown(event, index)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerCancel}
              >
                <CardBack />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DeckFan;
