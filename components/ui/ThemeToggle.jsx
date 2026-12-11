"use client";

import { useRef } from "react";
import { LuMoon, LuSun } from "react-icons/lu";

export function ThemeToggle() {
  const switchingRef = useRef(false);

  function toggleTheme() {
    if (switchingRef.current) return;
    const root = document.documentElement;
    const current = root.dataset.theme === "parchment" ? "parchment" : "night";
    const next = current === "night" ? "parchment" : "night";
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const commit = () => {
      root.dataset.theme = next;
      try {
        window.localStorage.setItem("astraea-theme", next);
      } catch {
        // Theme still works for this page even when storage is blocked.
      }
    };

    if (reduced) {
      commit();
      return;
    }

    switchingRef.current = true;
    const currentBg =
      getComputedStyle(root).getPropertyValue("--bg").trim() || "#080b12";
    const overlay = document.createElement("div");
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.cssText = [
      "position:fixed",
      "inset:0",
      "z-index:200",
      "pointer-events:none",
      `background:${currentBg}`,
      "opacity:0",
      "transition:opacity 220ms ease",
    ].join(";");
    document.body.appendChild(overlay);

    window.requestAnimationFrame(() => {
      overlay.style.opacity = "1";
    });

    window.setTimeout(() => {
      commit();
      window.requestAnimationFrame(() => {
        overlay.style.opacity = "0";
      });
      window.setTimeout(() => {
        overlay.remove();
        switchingRef.current = false;
      }, 340);
    }, 240);
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Ganti tema terang atau gelap"
      title="Ganti tema"
      className="glass-icon inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors duration-200 hover:text-gold active:scale-[0.98]"
    >
      <LuSun className="theme-icon-sun h-[1.05rem] w-[1.05rem]" />
      <LuMoon className="theme-icon-moon h-[1.05rem] w-[1.05rem]" />
    </button>
  );
}

export default ThemeToggle;
