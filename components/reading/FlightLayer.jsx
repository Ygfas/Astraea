"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useLatest } from "@/hooks/useLatest";
import { CardBack } from "./CardBack";

export function FlightLayer({ flight, onDone }) {
  const cardRef = useRef(null);
  const onDoneRef = useLatest(onDone);
  const doneRef = useRef(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    doneRef.current = false;
  }, [flight]);

  useGSAP(
    () => {
      if (!flight || !cardRef.current) return;
      if (reduced || !flight.to) return;

      const { from, to } = flight;
      const scale = to.width / from.width;
      const dx = to.left - from.left;
      const dy = to.top - from.top;

      const timeline = gsap.timeline({
        onComplete: () => {
          if (doneRef.current) return;
          doneRef.current = true;
          onDoneRef.current?.();
        },
      });
      timeline
        .to(cardRef.current, {
          x: dx,
          y: dy,
          scale,
          rotation: -3,
          duration: 0.64,
          ease: "expo.inOut",
        })
        .to(cardRef.current, {
          rotation: 0,
          duration: 0.16,
          ease: "power2.out",
        });
      return () => timeline.kill();
    },
    { dependencies: [flight, reduced] },
  );

  useEffect(() => {
    if (!flight) return;
    const timer = window.setTimeout(
      () => {
        if (doneRef.current) return;
        doneRef.current = true;
        onDoneRef.current?.();
      },
      reduced || !flight.to ? 60 : 1050,
    );
    return () => window.clearTimeout(timer);
  }, [flight, reduced, onDoneRef]);

  if (!flight) return null;

  const { from } = flight;

  return (
    <div className="pointer-events-none fixed inset-0 z-[60]" aria-hidden="true">
      <div
        ref={cardRef}
        className="absolute"
        style={{
          left: from.left,
          top: from.top,
          width: from.width,
          height: from.height,
          transformOrigin: "top left",
        }}
      >
        <CardBack />
        {Array.from({ length: 8 }, (_, index) => (
          <span
            key={index}
            className="stardust-dot"
            style={{ "--a": `${index * 45}deg` }}
          />
        ))}
      </div>
    </div>
  );
}

export default FlightLayer;
