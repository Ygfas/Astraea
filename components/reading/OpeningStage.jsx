"use client";

import { useEffect, useRef } from "react";
import { LuHistory, LuPlay, LuSun } from "react-icons/lu";
import { spreads } from "@/data/spreads.mjs";
import { OracleButton } from "@/components/ui/OracleButton";
import { SigilButton } from "@/components/ui/SigilButton";
import { StarMark } from "@/components/ui/StarMark";
import { GalaxySky } from "@/components/visuals/GalaxySky";
import { SkyDraw } from "@/components/visuals/SkyDraw";
import { PeekRow } from "./PeekRow";

export function OpeningStage({
  spreadId,
  onChangeSpread,
  onStart,
  onDemo,
  onOpenDaily,
  onOpenHistory,
}) {
  const rootRef = useRef(null);

  useEffect(() => {
    const media = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!media.matches) return;
    const root = rootRef.current;
    if (!root) return;

    const handleMove = (event) => {
      const x = Math.max(
        -1,
        Math.min(1, (event.clientX / window.innerWidth - 0.5) * 2),
      );
      const y = Math.max(
        -1,
        Math.min(1, (event.clientY / window.innerHeight - 0.5) * 2),
      );
      root.style.setProperty("--gaze-x", x.toFixed(3));
      root.style.setProperty("--gaze-y", y.toFixed(3));
    };

    const reset = () => {
      root.style.setProperty("--gaze-x", "0");
      root.style.setProperty("--gaze-y", "0");
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerleave", reset);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className="opening-stage relative flex min-h-[calc(100svh-4rem)] w-full flex-col overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0">
        <GalaxySky />
        <SkyDraw />
      </div>

      <div className="opening-topbar pointer-events-none relative z-10 flex items-center justify-end gap-4 px-4 pt-4 text-[0.62rem] uppercase tracking-[0.2em] text-muted sm:px-6 lg:px-8">
        <div className="pointer-events-auto flex items-center gap-4">
          <SigilButton
            onClick={onOpenDaily}
            icon={<LuSun className="h-3.5 w-3.5" />}
            className="!text-[0.6rem] uppercase tracking-[0.18em]"
          >
            Kartu hari ini
          </SigilButton>
          <SigilButton
            onClick={onOpenHistory}
            icon={<LuHistory className="h-3.5 w-3.5" />}
            className="!text-[0.6rem] uppercase tracking-[0.18em]"
          >
            Riwayat
          </SigilButton>
        </div>
      </div>

      <div className="opening-hero pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-2 pt-1 text-center">
        <p className="opening-hero-eyebrow flex items-center gap-2.5 text-[0.6rem] uppercase tracking-[0.24em] text-gold">
          <StarMark className="h-3 w-3" />
          78 kartu Rider-Waite-Smith
        </p>
        <h1 className="opening-hero-title mt-4 font-display text-[clamp(3.2rem,7vw,6.2rem)] leading-[0.9] tracking-[-0.035em] text-ink">
          Tarik kartu.
        </h1>
        <p className="opening-hero-copy mt-3 max-w-md text-sm leading-6 text-muted">
          Ketuk satu kartu buat intip.
          <span className="hidden sm:inline">
            {" "}
            Atau tarik garis di langit buat bikin rasi sendiri.
          </span>
        </p>
        <div className="pointer-events-auto mt-7 w-full max-w-5xl">
          <PeekRow />
        </div>
      </div>

      <div className="opening-dock opening-dock-in relative z-20 flex w-full flex-wrap items-center justify-between gap-4 border-t border-line px-4 py-3 sm:px-6 md:flex-nowrap lg:px-8">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <p className="text-[0.58rem] uppercase tracking-[0.18em] text-muted">
            Bentangan
          </p>
          <div
            role="group"
            aria-label="Pilih jumlah kartu"
            className="flex items-end gap-4 sm:gap-6"
          >
            {spreads.map((spread) => {
              const active = spread.id === spreadId;
              return (
                <button
                  key={spread.id}
                  type="button"
                  onClick={() => onChangeSpread(spread.id)}
                  aria-pressed={active}
                  className={
                    active
                      ? "group flex min-h-10 flex-col items-center pb-0.5 text-center text-ink"
                      : "group flex min-h-10 flex-col items-center pb-0.5 text-center text-muted transition-colors hover:text-ink"
                  }
                >
                  <span
                    className="mb-1.5 flex flex-col items-center"
                    aria-hidden="true"
                  >
                    <span
                      className={
                        active
                          ? "spread-node-dot spread-node-dot-active"
                          : "spread-node-dot"
                      }
                    />
                    <span
                      className={
                        active
                          ? "spread-node-line spread-node-line-active"
                          : "spread-node-line"
                      }
                    />
                  </span>
                  <span className="flex items-baseline gap-1.5">
                    <span
                      className={
                        active
                          ? "font-display text-xl leading-none text-gold"
                          : "font-display text-xl leading-none"
                      }
                    >
                      {spread.count}
                    </span>
                    <span className="text-[0.55rem] uppercase tracking-[0.12em]">
                      kartu
                    </span>
                  </span>
                  <span
                    className={
                      active
                        ? "mt-0.5 block text-[0.55rem] uppercase tracking-[0.12em] text-gold"
                        : "mt-0.5 block text-[0.55rem] uppercase tracking-[0.12em] text-muted"
                    }
                  >
                    {spread.eyebrow}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
          <SigilButton
            onClick={onDemo}
            icon={<LuPlay className="h-3.5 w-3.5 text-gold" />}
            className="!text-[0.62rem] uppercase tracking-[0.14em]"
          >
            Putar contoh
          </SigilButton>
          <OracleButton label="Sebar" sub="kartu" onClick={onStart} />
        </div>
      </div>
    </section>
  );
}

export default OpeningStage;
