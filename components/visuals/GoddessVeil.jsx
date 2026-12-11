"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { GalaxySky } from "./GalaxySky";

export function GoddessVeil({ trigger }) {
  const veilRef = useRef(null);
  const figureRef = useRef(null);

  useGSAP(
    () => {
      const veil = veilRef.current;
      const figure = figureRef.current;
      if (!veil) return;

      const ring = veil.querySelector(".goddess-veil-ring");
      const line = veil.querySelector(".goddess-veil-line");
      const galaxy = veil.querySelector(".galaxy-sky");
      const media = gsap.matchMedia();
      let pauseTimer = 0;

      const startPlaying = () => {
        veil.dataset.playing = "true";
        window.clearTimeout(pauseTimer);
        pauseTimer = window.setTimeout(() => {
          delete veil.dataset.playing;
        }, 2100);
      };

      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.killTweensOf([veil, figure, ring, line]);
        startPlaying();

        const timeline = gsap.timeline({
          defaults: { ease: "power2.inOut" },
        });

        timeline
          .set(veil, { autoAlpha: 1 })
          .fromTo(
            ring,
            { rotateX: -90, opacity: 0 },
            {
              rotateX: 0,
              opacity: 0.32,
              duration: 0.58,
              ease: "power2.out",
            },
            0,
          )
          .fromTo(
            line,
            { scaleX: 0, opacity: 0, transformOrigin: "left center" },
            {
              scaleX: 1,
              opacity: 0.42,
              duration: 0.54,
            },
            0.08,
          )
          .fromTo(
            galaxy,
            { scale: 1.04 },
            { scale: 1.18, duration: 1.1, ease: "power2.in" },
            0,
          )
          .fromTo(
            figure,
            {
              rotateX: -12,
              rotateY: 10,
              autoAlpha: 0,
              y: 26,
              transformPerspective: 1400,
            },
            {
              rotateX: 0,
              rotateY: 0,
              autoAlpha: 0.68,
              y: 0,
              duration: 0.52,
              ease: "power2.out",
            },
            0.14,
          )
          .to(figure, { autoAlpha: 0, duration: 0.34 }, 0.62)
          .to(veil, { autoAlpha: 0, duration: 0.5 }, 0.64);

        const safety = window.setTimeout(() => {
          gsap.set(veil, { autoAlpha: 0 });
          delete veil.dataset.playing;
        }, 2000);

        return () => {
          window.clearTimeout(safety);
          window.clearTimeout(pauseTimer);
          delete veil.dataset.playing;
          timeline.kill();
        };
      });

      media.add("(prefers-reduced-motion: reduce)", () => {
        gsap.killTweensOf(veil);
        startPlaying();
        const timeline = gsap.timeline({
          onComplete: () => {
            delete veil.dataset.playing;
          },
        });
        timeline
          .set(veil, { autoAlpha: 1 })
          .to(veil, { autoAlpha: 0, duration: 0.22 });
        return () => {
          window.clearTimeout(pauseTimer);
          delete veil.dataset.playing;
          timeline.kill();
        };
      });

      return () => {
        window.clearTimeout(pauseTimer);
        delete veil.dataset.playing;
        media.revert();
      };
    },
    { dependencies: [trigger] },
  );

  return (
    <div ref={veilRef} className="goddess-veil" aria-hidden="true">
      <div className="goddess-veil-ring" />
      <div ref={figureRef} className="goddess-veil-figure">
        <GalaxySky />
      </div>
      <div className="goddess-veil-line" />
    </div>
  );
}

export default GoddessVeil;
