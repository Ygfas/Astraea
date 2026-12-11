"use client";

import { useEffect, useRef, useState } from "react";

const TRAIL_LIMIT = 30;
const BURST_LIFE = 1.3;

function toRgba(value, alpha, fallback) {
  const hex = value?.trim();
  if (!hex || !hex.startsWith("#")) {
    return `rgba(${fallback}, ${alpha})`;
  }
  const normalized =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  const match = /^#([0-9a-f]{6})$/i.exec(normalized);
  if (!match) return `rgba(${fallback}, ${alpha})`;
  const number = Number.parseInt(match[1], 16);
  const r = (number >> 16) & 255;
  const g = (number >> 8) & 255;
  const b = number & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function ConstellationCursor() {
  const canvasRef = useRef(null);
  const [isClicking, setIsClicking] = useState(false);
  const rafRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const media = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!canvas || !media.matches) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let accent = "#d4b06a";
    let moon = "#aebbd0";
    let lastTime = 0;
    let hasLast = false;
    let last = { x: 0, y: 0 };
    const trail = [];
    const bursts = [];
    let animationFrame = 0;

    function readColors() {
      const styles = getComputedStyle(document.documentElement);
      accent = styles.getPropertyValue("--accent").trim() || accent;
      moon = styles.getPropertyValue("--moon").trim() || moon;
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function schedule() {
      animationFrame = window.requestAnimationFrame(draw);
    }

    function draw() {
      const now = performance.now();
      context.clearRect(0, 0, width, height);

      // Draw fading trail
      for (let index = 1; index < trail.length; index += 1) {
        const previous = trail[index - 1];
        const current = trail[index];
        const alpha = Math.min(previous.life, current.life) * 0.28;
        if (alpha <= 0.01) continue;
        context.strokeStyle = toRgba(moon, alpha, "174, 187, 208");
        context.lineWidth = 0.7;
        context.beginPath();
        context.moveTo(previous.x, previous.y);
        context.lineTo(current.x, current.y);
        context.stroke();
      }

      // Update and draw trail points
      for (const point of trail) {
        point.life *= 0.94;
        if (point.life <= 0.02) continue;
        context.fillStyle = toRgba(accent, point.life * 0.8, "212, 176, 106");
        context.beginPath();
        context.arc(point.x, point.y, 0.4 + point.life * 0.9, 0, Math.PI * 2);
        context.fill();
      }

      // Remove dead trail points
      while (trail.length && trail[0].life < 0.02) trail.shift();

      // Draw bursts (click effects)
      for (const burst of bursts) {
        const age = (now - burst.createdAt) / 1000;
        const life = Math.max(0, 1 - age / BURST_LIFE);
        if (life <= 0) {
          bursts.shift();
          continue;
        }
        const scale = 1 + age * 0.22;

        context.strokeStyle = toRgba(accent, life * 0.45, "212, 176, 106");
        context.lineWidth = 0.8;
        context.beginPath();

        const points = burst.points;
        if (points.length > 0) {
          const first = points[0];
          context.moveTo(burst.x + first.x * scale, burst.y + first.y * scale);
          for (let i = 1; i < points.length; i++) {
            const p = points[i];
            context.lineTo(burst.x + p.x * scale, burst.y + p.y * scale);
          }
          context.stroke();
        }

        // Draw orbit points
        for (const point of points) {
          const x = burst.x + point.x * scale;
          const y = burst.y + point.y * scale;
          const pointLife = life * 0.7 + 0.15;
          context.fillStyle = toRgba(accent, pointLife, "212, 176, 106");
          context.beginPath();
          context.arc(x, y, 1.2 + pointLife * 0.8, 0, Math.PI * 2);
          context.fill();
        }
      }

      // Clean up finished bursts
      while (bursts.length && bursts[0].createdAt < now - BURST_LIFE * 1000)
        bursts.shift();

      // Schedule next frame if there's activity
      if (trail.length || bursts.length) schedule();
      else if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = 0;
      }
    }

    readColors();
    resize();

    const observer = new MutationObserver(readColors);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    window.addEventListener("resize", resize);

    function handleMove(event) {
      const now = performance.now();
      if (now - lastTime < 12) return;
      lastTime = now;

      if (hasLast) {
        const distance = Math.hypot(
          event.clientX - last.x,
          event.clientY - last.y,
        );
        if (distance < 3) return;
      }

      last = { x: event.clientX, y: event.clientY };
      hasLast = true;
      trail.push({ x: event.clientX, y: event.clientY, life: 1 });
      if (trail.length > TRAIL_LIMIT) trail.shift();

      // Add burst on rapid movement or click
      if (isClicking) {
        handleDown(event);
      }

      schedule();
    }

    function handleDown(event) {
      const points = [
        { x: 0, y: 0 },
        { x: 8, y: -6 },
        { x: 18, y: -15 },
        { x: 12, y: -25 },
        { x: 2, y: -20 },
        { x: -8, y: -10 },
      ];
      bursts.push({
        x: event.clientX,
        y: event.clientY,
        points,
        createdAt: performance.now(),
      });
      schedule();
    }

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", () => setIsClicking(false), {
      passive: true,
    });
    window.addEventListener("pointercancel", () => setIsClicking(false), {
      passive: true,
    });

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", () => setIsClicking(false));
      window.removeEventListener("pointercancel", () => setIsClicking(false));
      observer.disconnect();
    };
  }, [isClicking]);

  return (
    <canvas
      ref={canvasRef}
      className="constellation-cursor"
      aria-hidden="true"
    />
  );
}