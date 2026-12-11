"use client";

import { useEffect, useRef, useState } from "react";
import { LuHistory, LuX } from "react-icons/lu";
import { clearHistory, readHistory } from "@/lib/history.mjs";
import { restoreReading } from "@/lib/reading.mjs";
import { gsap } from "@/lib/gsap";

export function HistoryDrawer({ open, onClose, onRestore }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const [entries, setEntries] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      setEntries(readHistory());
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      closeRef.current?.focus();
      gsap.killTweensOf(dialog);
      gsap.fromTo(
        dialog,
        { xPercent: 100, autoAlpha: 0 },
        {
          xPercent: 0,
          autoAlpha: 1,
          duration: 0.42,
          ease: "power3.out",
        },
      );
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  function closeDrawer() {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      dialog.close();
      return;
    }
    const fallback = window.setTimeout(() => {
      if (dialog.open) dialog.close();
    }, 520);
    gsap.to(dialog, {
      xPercent: 100,
      autoAlpha: 0,
      duration: 0.28,
      ease: "power2.in",
      onComplete: () => {
        window.clearTimeout(fallback);
        dialog.close();
      },
    });
  }

  function handleRestore(entry) {
    const restored = restoreReading(entry);
    if (!restored) return;
    onRestore(restored);
    onClose();
  }

  function handleClear() {
    clearHistory();
    setEntries([]);
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        closeDrawer();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) closeDrawer();
      }}
      aria-labelledby="history-title"
      className="history-dialog dialog-panel"
    >
      <div className="flex min-h-full flex-col">
        <div className="flex items-center justify-between gap-4 px-5 pb-4 pt-5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <LuHistory className="h-4 w-4 text-gold" />
            <h2
              id="history-title"
              className="font-display text-2xl text-ink"
            >
              Riwayat
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="Tutup riwayat"
            onClick={closeDrawer}
            className="glass-icon inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:text-gold"
          >
            <LuX className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-6 sm:px-6">
          {!loaded ? (
            <p className="text-sm text-muted">Bentar, buka riwayat...</p>
          ) : entries.length === 0 ? (
            <div className="flex min-h-[50svh] flex-col justify-center">
              <p className="font-display text-2xl text-ink">
                Belum ada bacaan.
              </p>
              <p className="mt-2 max-w-xs text-sm leading-7 text-muted">
                Bacaan yang selesai bakal kesimpan di perangkat ini. Santai,
                mulai aja dulu.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {entries.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => handleRestore(entry)}
                    className="group w-full py-4 text-left"
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-lg text-ink transition-colors group-hover:text-gold">
                        {entry.spreadName}
                      </span>
                      <span className="shrink-0 text-[0.62rem] uppercase tracking-[0.14em] text-muted">
                        {new Date(entry.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </span>
                    <span className="mt-1 block truncate text-[0.72rem] text-muted">
                      {(entry.cardNames ?? []).join(" · ")}
                    </span>
                    {entry.summary ? (
                      <span className="mt-2 line-clamp-2 block text-xs leading-6 text-muted">
                        {entry.summary}
                      </span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <p className="text-[0.6rem] uppercase tracking-[0.14em] text-muted">
            Disimpan di perangkat
          </p>
          {entries.length ? (
            <button
              type="button"
              onClick={handleClear}
              className="text-[0.65rem] uppercase tracking-[0.14em] text-muted transition-colors hover:text-gold"
            >
              Hapus semua
            </button>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}

export default HistoryDrawer;
