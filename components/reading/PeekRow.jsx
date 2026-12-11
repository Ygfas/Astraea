"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cards } from "@/data/cards.mjs";
import { shuffle } from "@/lib/random.mjs";
import { gsap, useGSAP } from "@/lib/gsap";
import { CardBack } from "./CardBack";

const COUNT = 7;

export function PeekRow() {
  const rootRef = useRef(null);
  const waveRef = useRef(null);
  const interactedRef = useRef(false);
  const idleResumeRef = useRef(0);
  const [rowCards, setRowCards] = useState([]);
  const [ready, setReady] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    let cancelled = false;
    let readyTimer;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const next = shuffle(cards).slice(0, COUNT);
      setRowCards(next);

      let settled = 0;
      const settle = () => {
        settled += 1;
        if (settled >= next.length && !cancelled) setReady(true);
      };

      for (const card of next) {
        const image = new window.Image();
        image.onload = settle;
        image.onerror = settle;
        image.src = card.image;
      }

      readyTimer = window.setTimeout(() => {
        if (!cancelled) setReady(true);
      }, 1200);
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (readyTimer) window.clearTimeout(readyTimer);
    };
  }, []);

  useEffect(
    () => () => {
      if (idleResumeRef.current) window.clearTimeout(idleResumeRef.current);
    },
    [],
  );

  useGSAP(
    () => {
      if (!ready || !rowCards.length || interactedRef.current) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const inners = gsap.utils.toArray(".peek-inner");
        const wave = gsap.timeline({
          delay: 0.35,
          onComplete: () => {
            waveRef.current = null;
          },
        });
        waveRef.current = wave;

        inners.forEach((inner, index) => {
          const at = index * 0.09;
          wave
            .to(
              inner,
              {
                rotateY: 180,
                y: -12,
                duration: 0.42,
                ease: "power2.inOut",
              },
              at,
            )
            .to(
              inner,
              {
                rotateY: 0,
                y: 0,
                duration: 0.54,
                ease: "power2.inOut",
              },
              at + 0.58,
            );
        });

        gsap.to(".peek-line", {
          y: -4,
          duration: 6.5,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          delay: 1.4,
        });

        return () => {
          wave.kill();
          gsap.killTweensOf(".peek-line");
        };
      });
      return () => media.revert();
    },
    { scope: rootRef, dependencies: [ready, rowCards.length] },
  );

  useGSAP(
    () => {
      if (!ready || !rootRef.current) return;
      const media = gsap.matchMedia();
      media.add(
        "(pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const root = rootRef.current;
          const xTo = gsap.quickTo(root, "x", {
            duration: 0.9,
            ease: "power3",
          });
          const yTo = gsap.quickTo(root, "y", {
            duration: 0.9,
            ease: "power3",
          });

          const handleMove = (event) => {
            const x = (event.clientX / window.innerWidth - 0.5) * 12;
            const y = (event.clientY / window.innerHeight - 0.5) * 7;
            xTo(x);
            yTo(y);
          };

          window.addEventListener("pointermove", handleMove);
          return () => {
            window.removeEventListener("pointermove", handleMove);
            gsap.set(root, { clearProps: "transform" });
          };
        },
      );
      return () => media.revert();
    },
    { scope: rootRef, dependencies: [ready] },
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!ready || !rowCards.length || !root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let timer = 0;
    let step = 1;
    let paused = false;

    const clearTimer = () => {
      if (timer) window.clearTimeout(timer);
    };

    function tick() {
      if (cancelled) return;
      if (interactedRef.current || paused) {
        timer = window.setTimeout(tick, 4000);
        return;
      }

      const index = step % rowCards.length;
      step += 1;
      const inners = root.querySelectorAll(".peek-inner");
      const inner = inners[index];
      if (!inner) {
        timer = window.setTimeout(tick, 3000);
        return;
      }

      setActiveIndex(index);
      gsap.to(inner, {
        rotateY: 180,
        y: -16,
        duration: 0.62,
        ease: "power3.inOut",
        overwrite: true,
      });

      timer = window.setTimeout(() => {
        if (!cancelled && !interactedRef.current) {
          gsap.to(inner, {
            rotateY: 0,
            y: 0,
            duration: 0.55,
            ease: "power3.inOut",
            overwrite: true,
          });
          setActiveIndex(null);
        }
        timer = window.setTimeout(tick, 6200);
      }, 3600);
    }

    const onEnter = () => {
      paused = true;
    };

    const onLeave = () => {
      paused = false;
    };

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    timer = window.setTimeout(tick, 4200);

    return () => {
      cancelled = true;
      clearTimer();
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [ready, rowCards.length]);

  function handleClick(index) {
    if (!rowCards[index] || !rootRef.current) return;

    interactedRef.current = true;
    waveRef.current?.kill();
    waveRef.current = null;

    if (idleResumeRef.current) window.clearTimeout(idleResumeRef.current);
    idleResumeRef.current = window.setTimeout(() => {
      interactedRef.current = false;
    }, 30000);

    const inners = rootRef.current.querySelectorAll(".peek-inner");
    const isActive = activeIndex === index;

    inners.forEach((inner, innerIndex) => {
      if (innerIndex !== index) {
        gsap.to(inner, {
          rotateY: 0,
          y: 0,
          duration: 0.42,
          ease: "power3.inOut",
          overwrite: true,
        });
      }
    });

    gsap.to(inners[index], {
      rotateY: isActive ? 0 : 180,
      y: isActive ? 0 : -16,
      duration: 0.62,
      ease: "power3.inOut",
      overwrite: true,
    });

    setActiveIndex(isActive ? null : index);
  }

  const activeCard = activeIndex === null ? null : rowCards[activeIndex];
  const displayCount = rowCards.length || COUNT;
  const midpoint = (displayCount - 1) / 2;

  return (
    <div ref={rootRef} className="peek-row">
      <div
        className="peek-line"
        role="group"
        aria-label="Kartu pembuka. Ketuk untuk melihat sekilas."
      >
        {Array.from({ length: displayCount }, (_, index) => {
          const card = rowCards[index];
          const active = activeIndex === index;
          const tilt = (index - midpoint) * 0.5;
          const normalized = midpoint === 0 ? 0 : (index - midpoint) / midpoint;
          const arc = -(1 - normalized * normalized) * 24;
          return (
            <div
              key={card?.id ?? `placeholder-${index}`}
              role="button"
              tabIndex={0}
              className="peek-card"
              data-active={active ? "true" : "false"}
              style={{ "--tilt": tilt, "--arc": `${arc.toFixed(2)}px`, "--i": index }}
              onClick={() => handleClick(index)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handleClick(index);
                }
              }}
              aria-label={
                card
                  ? active
                    ? `${card.name}. Ketuk untuk menutup.`
                    : "Kartu tertutup. Ketuk untuk melihat sekilas."
                  : "Kartu tertutup"
              }
              aria-pressed={active}
            >
              <div className="peek-inner">
                <div className="peek-face peek-back">
                  <CardBack bare />
                </div>
                <div className="peek-face peek-front">
                  {card ? (
                    <Image
                      src={card.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 42vw, 260px"
                      loading="eager"
                      className="tarot-image"
                    />
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="peek-caption">
        {activeCard ? (
          <div key={activeCard.id} className="peek-caption-in">
            <p className="font-display text-[clamp(1.4rem,2vw,1.8rem)] leading-tight text-ink">
              {activeCard.name}
            </p>
            <p className="mt-1 text-[0.62rem] uppercase tracking-[0.18em] text-gold">
              {activeCard.nameId} · {activeCard.keywords.upright[0]}
            </p>
          </div>
        ) : (
          <span className="h-px w-12 bg-line" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}

export default PeekRow;
