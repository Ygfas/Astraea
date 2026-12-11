"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cards } from "@/data/cards.mjs";

const REVEAL_MS = 7000;

export function SkyDraw() {
  const canvasRef = useRef(null);
  const [reveal, setReveal] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const media = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!canvas || !media.matches) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let frame = 0;
    let clearTimer = 0;
    let accent = "#c9a45f";
    const points = [];
    let drawing = false;

    function readColors() {
      const styles = getComputedStyle(document.documentElement);
      accent = styles.getPropertyValue("--accent").trim() || accent;
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(draw);
    }

    function draw() {
      frame = 0;
      context.clearRect(0, 0, width, height);
      if (points.length < 2) return;

      context.lineJoin = "round";
      context.lineCap = "round";
      context.strokeStyle = accent;
      context.lineWidth = 1.15;
      context.globalAlpha = 0.85;
      context.shadowBlur = 12;
      context.shadowColor = accent;
      context.beginPath();
      points.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.stroke();

      context.shadowBlur = 0;
      context.globalAlpha = 1;
      context.fillStyle = accent;
      points.forEach((point, index) => {
        if (index % 2 !== 0) return;
        context.beginPath();
        context.arc(point.x, point.y, index === 0 ? 2.6 : 1.4, 0, Math.PI * 2);
        context.fill();
      });

      const first = points[0];
      const last = points[points.length - 1];
      context.globalAlpha = 0.9;
      [first, last].forEach((point) => {
        context.beginPath();
        context.moveTo(point.x - 6, point.y);
        context.lineTo(point.x + 6, point.y);
        context.moveTo(point.x, point.y - 6);
        context.lineTo(point.x, point.y + 6);
        context.strokeStyle = accent;
        context.lineWidth = 0.8;
        context.stroke();
      });
    }

    function localPoint(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    }

    function handleDown(event) {
      if (event.button !== 0) return;
      drawing = true;
      points.length = 0;
      points.push(localPoint(event));
      setReveal(null);
      if (clearTimer) window.clearTimeout(clearTimer);
      schedule();
    }

    function handleMove(event) {
      if (!drawing) return;
      const point = localPoint(event);
      const last = points[points.length - 1];
      if (!last) return;
      if (Math.hypot(point.x - last.x, point.y - last.y) < 9) return;
      points.push(point);
      if (points.length > 220) points.shift();
      schedule();
    }

    function handleUp(event) {
      if (!drawing) return;
      drawing = false;

      if (points.length < 4) {
        points.length = 0;
        schedule();
        return;
      }

      const card = cards[Math.floor(Math.random() * cards.length)];
      const x = Math.max(90, Math.min(window.innerWidth - 90, event.clientX));
      const y = Math.max(150, Math.min(window.innerHeight - 150, event.clientY));
      setReveal({ card, x, y });

      if (clearTimer) window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => {
        setReveal(null);
        points.length = 0;
        schedule();
      }, REVEAL_MS);
    }

    readColors();
    resize();

    const observer = new MutationObserver(readColors);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    canvas.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    window.addEventListener("resize", resize);

    return () => {
      window.cancelAnimationFrame(frame);
      if (clearTimer) window.clearTimeout(clearTimer);
      canvas.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
      window.removeEventListener("resize", resize);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="sky-draw" aria-hidden="true" />
      {reveal ? (
        <div
          className="sky-reveal"
          style={{ left: reveal.x, top: reveal.y }}
          aria-live="polite"
        >
          <div className="sky-reveal-card">
            <Image
              src={reveal.card.image}
              alt=""
              fill
              sizes="120px"
              className="object-cover"
            />
          </div>
          <div className="sky-reveal-copy">
            <p className="text-[0.52rem] uppercase tracking-[0.2em] text-gold">
              Rasi kecilmu
            </p>
            <p className="mt-1 font-display text-[1.05rem] leading-tight text-ink">
              {reveal.card.name}
            </p>
            <p className="mt-0.5 text-[0.55rem] uppercase tracking-[0.14em] text-muted">
              {reveal.card.nameId}
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}

export default SkyDraw;
