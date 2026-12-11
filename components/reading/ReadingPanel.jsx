"use client";

import { useEffect, useRef, useState } from "react";
import {
  LuCopy,
  LuMaximize2,
  LuMinimize2,
  LuRotateCcw,
  LuShare2,
} from "react-icons/lu";
import { SigilButton } from "@/components/ui/SigilButton";
import { StarMark } from "@/components/ui/StarMark";
import { cn } from "@/lib/cn";
import { SpreadConstellation } from "./SpreadConstellation";
import { ReadingNote } from "./ReadingNote";

export function ReadingPanel({
  reading,
  activeIndex,
  onSelect,
  onReset,
  onCopy,
  onShare,
  copied,
}) {
  const [focus, setFocus] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const copyTimerRef = useRef(null);
  const entry = reading.entries[activeIndex] ?? reading.entries[0];
  const reversed = entry?.orientation === "reversed";

  useEffect(() => {
    function onFocusEvent(event) {
      setFocus(Boolean(event.detail));
    }
    window.addEventListener("astraea:focus", onFocusEvent);
    return () => {
      window.removeEventListener("astraea:focus", onFocusEvent);
      document.documentElement.dataset.focus = "false";
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  async function handleCopyClick(mode) {
    const ok = await onCopy(mode);
    if (ok) {
      setCopyFailed(false);
      return;
    }
    setCopyFailed(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopyFailed(false), 2600);
  }

  function toggleFocus() {
    const next = !focus;
    setFocus(next);
    document.documentElement.dataset.focus = next ? "true" : "false";
    window.dispatchEvent(new CustomEvent("astraea:focus", { detail: next }));
  }

  return (
    <aside
      id="reading-panel"
      className="scroll-mt-24 lg:col-span-4 lg:col-start-9"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.6rem] uppercase tracking-[0.18em] text-muted">
          Peta bentangan
        </p>
        <button
          type="button"
          onClick={toggleFocus}
          aria-pressed={focus}
          className="sigil-button !min-h-8 !px-2 !text-[0.6rem] uppercase tracking-[0.14em]"
        >
          {focus ? (
            <LuMinimize2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <LuMaximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {focus ? "Keluar fokus" : "Fokus"}
        </button>
      </div>

      <div className="mt-3">
        <SpreadConstellation
          entries={reading.entries}
          activeIndex={activeIndex}
          onSelect={onSelect}
        />
      </div>

      {entry ? (
        <div
          key={entry.position.id}
          className="panel-swap mt-8 border-t border-line pt-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-[0.62rem] uppercase tracking-[0.2em] text-gold">
              {entry.position.label}
            </p>
            <span className="h-px flex-1 bg-line" aria-hidden="true" />
            <span
              className={cn(
                "flex items-center gap-1.5 text-[0.58rem] uppercase tracking-[0.14em]",
                reversed ? "text-ink" : "text-muted",
              )}
            >
              <span
                className={cn(
                  "h-1 w-1 rounded-full",
                  reversed ? "bg-oxblood" : "bg-gold",
                )}
                aria-hidden="true"
              />
              {entry.orientationLabel}
            </span>
          </div>

          <h2 className="mt-4 font-display text-[clamp(1.9rem,3vw,2.6rem)] leading-[1.02] text-ink">
            {entry.card.name}
          </h2>
          <p className="mt-1 font-display text-lg text-muted">
            {entry.card.nameId}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {entry.keywords.map((keyword) => (
              <span
                key={keyword}
                className="rounded-full border border-line px-2.5 py-1 text-[0.68rem] text-muted"
              >
                {keyword}
              </span>
            ))}
          </div>

          <p className="mt-5 text-xs leading-6 text-muted italic">
            {entry.card.symbolism}
          </p>

          <p className="mt-4 text-sm leading-7 text-muted">{entry.meaning}</p>

          <div className="advice-block mt-5">
            <p className="text-[0.6rem] uppercase tracking-[0.16em] text-muted">
              Saran
            </p>
            <p className="mt-1.5 text-sm leading-6 text-ink">{entry.advice}</p>
          </div>

          <p className="mt-4 text-xs leading-6 text-muted">
            {entry.reflection}
          </p>
        </div>
      ) : null}

      <div className="mt-8 border-t border-line pt-6">
        <div className="flex items-center gap-2">
          <StarMark className="h-3.5 w-3.5 text-gold" />
          <h2 className="text-[0.68rem] uppercase tracking-[0.2em] text-ink">
            Benang merah
          </h2>
        </div>
        <p className="mt-4 max-w-[46ch] text-sm leading-7 text-muted">
          {reading.summary}
        </p>

        {reading.hasReversed ? (
          <p className="mt-5 max-w-[46ch] border-l border-line pl-4 text-xs leading-6 text-muted">
            Kartu terbalik di sini dibaca sebagai energi yang ketahan,
            berlebihan, atau belum nemu bentuk. Bukan pertanda buruk.
          </p>
        ) : null}

        <ReadingNote readingId={reading.id} />
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-line pt-6">
        <SigilButton
          onClick={() => handleCopyClick("brief")}
          icon={<LuCopy className="h-3.5 w-3.5" />}
          className="!text-[0.65rem] uppercase tracking-[0.12em]"
        >
          Salin ringkas
        </SigilButton>
        <SigilButton
          onClick={() => handleCopyClick("full")}
          icon={<LuCopy className="h-3.5 w-3.5 text-gold" />}
          className="!text-[0.65rem] uppercase tracking-[0.12em]"
        >
          Salin lengkap
        </SigilButton>
        <SigilButton
          onClick={onShare}
          icon={<LuShare2 className="h-3.5 w-3.5" />}
          className="!text-[0.65rem] uppercase tracking-[0.12em]"
        >
          Bagikan
        </SigilButton>
        <SigilButton
          onClick={onReset}
          icon={<LuRotateCcw className="h-3.5 w-3.5" />}
          className="!text-[0.65rem] uppercase tracking-[0.12em]"
        >
          Mulai ulang
        </SigilButton>
      </div>

      <p className="mt-3 text-[0.6rem] uppercase tracking-[0.14em] text-muted">
        {copyFailed
          ? "Nggak bisa nyalin otomatis. Coba lagi, ya."
          : copied
            ? "Bacaan udah disalin."
            : "Semua diproses di perangkatmu."}
      </p>
      <p className="mt-2 hidden text-[0.58rem] uppercase tracking-[0.12em] text-muted sm:block">
        Panah kiri dan kanan pindah kartu. Esc keluar dari mode fokus.
      </p>
    </aside>
  );
}

export default ReadingPanel;
