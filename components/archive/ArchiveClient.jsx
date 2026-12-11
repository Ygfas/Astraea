"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { LuStar, LuX } from "react-icons/lu";
import { cards } from "@/data/cards.mjs";
import { ORIENTATION_LABELS } from "@/lib/reading.mjs";
import { Flip, gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { Chip } from "@/components/ui/Button";

const FAVORITES_KEY = "astraea-favorites";

const filters = [
  { id: "all", label: "Semua" },
  { id: "favorites", label: "Favorit" },
  { id: "major", label: "Major" },
  { id: "cups", label: "Cups" },
  { id: "pentacles", label: "Pentacles" },
  { id: "swords", label: "Swords" },
  { id: "wands", label: "Wands" },
];

function readFavorites() {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((id) => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function ArchiveClient() {
  const [filter, setFilter] = useState("all");
  const [favorites, setFavorites] = useState([]);
  const [activeCard, setActiveCard] = useState(null);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(() => setFavorites(readFavorites()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const visible =
    filter === "all"
      ? cards
      : filter === "favorites"
        ? cards.filter((card) => favorites.includes(card.id))
        : filter === "major"
          ? cards.filter((card) => card.arcana === "major")
          : cards.filter((card) => card.suit === filter);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!activeCard || !dialog) return;
    if (!dialog.open) dialog.showModal();
    closeButtonRef.current?.focus();
    gsap.fromTo(
      dialog,
      { autoAlpha: 0, y: 18, scale: 0.985 },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 0.38,
        ease: "power3.out",
      },
    );
  }, [activeCard]);

  function toggleFavorite(event, id) {
    event.stopPropagation();
    setFavorites((current) => {
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // Favorites still work for this session.
      }
      return next;
    });
  }

  function changeFilter(next) {
    if (next === filter) return;
    const elements = document.querySelectorAll("[data-archive-card]");
    const state = Flip.getState(elements);
    setFilter(next);
    window.requestAnimationFrame(() => {
      const nextElements = document.querySelectorAll("[data-archive-card]");
      gsap.set(nextElements, { autoAlpha: 1, y: 0 });
      Flip.from(state, {
        duration: reduced ? 0 : 0.4,
        ease: "power3.out",
        absolute: true,
        stagger: 0.008,
      });
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 py-4">
        <div
          className="flex flex-wrap gap-5"
          role="group"
          aria-label="Filter kartu"
        >
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => changeFilter(item.id)}
              aria-pressed={filter === item.id}
              className={
                filter === item.id
                  ? "flex min-h-9 items-center gap-2 text-xs text-gold"
                  : "flex min-h-9 items-center gap-2 text-xs text-muted transition-colors hover:text-ink"
              }
            >
              <span
                className={
                  filter === item.id
                    ? "h-1 w-1 rounded-full bg-gold shadow-[0_0_8px_var(--accent)]"
                    : "h-1 w-1 rounded-full bg-line"
                }
                aria-hidden="true"
              />
              {item.label}
            </button>
          ))}
        </div>
        <p className="text-[0.68rem] uppercase tracking-[0.16em] text-muted">
          {visible.length} kartu
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="flex min-h-[36svh] flex-col items-start justify-center">
          <p className="font-display text-2xl text-ink">
            Belum ada kartu favorit.
          </p>
          <p className="mt-2 max-w-sm text-sm leading-7 text-muted">
            Ketuk bintang di pojok kartu buat nyimpen kartu yang paling ngeh.
            Favorit kesimpan di perangkat ini.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-5 2xl:grid-cols-7">
          {visible.map((card) => {
            const favorite = favorites.includes(card.id);
            return (
              <div
                key={card.id}
                data-reveal
                className="group relative block text-left"
              >
                <button
                  type="button"
                  data-archive-card={card.id}
                  onClick={() => setActiveCard(card)}
                  className="block w-full text-left"
                >
                  <span className="sr-only">Baca makna</span>
                  <span className="relative block aspect-[700/1174] overflow-hidden rounded-[0.35rem] bg-surface shadow-[0_14px_34px_var(--shadow)] transition-[translate,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_24px_48px_var(--shadow)]">
                    <Image
                      src={card.image}
                      alt={`${card.name}, kartu tarot`}
                      fill
                      sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.018]"
                    />
                  </span>
                  <span className="mt-3 block font-display text-[1.05rem] leading-tight text-ink transition-colors group-hover:text-gold">
                    {card.name}
                  </span>
                  <span className="mt-1 block text-[0.66rem] uppercase tracking-[0.14em] text-muted">
                    {card.nameId}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={(event) => toggleFavorite(event, card.id)}
                  aria-pressed={favorite}
                  aria-label={
                    favorite
                      ? `Hapus ${card.name} dari favorit`
                      : `Simpan ${card.name} ke favorit`
                  }
                  className="absolute right-1.5 top-1.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-line/70 bg-surface/80 text-muted backdrop-blur transition-colors duration-200 hover:text-gold"
                >
                  <LuStar
                    className={
                      favorite
                        ? "h-4 w-4 fill-current text-gold"
                        : "h-4 w-4"
                    }
                  />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <dialog
        ref={dialogRef}
        onClose={() => setActiveCard(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
        aria-labelledby="card-dialog-title"
        data-lenis-prevent
        className="dialog-panel m-auto max-h-[88svh] w-[min(92vw,56rem)] overflow-y-auto rounded-[0.5rem] p-0"
      >
        {activeCard ? (
          <div className="grid md:grid-cols-[minmax(0,0.4fr)_1fr]">
            <div className="relative aspect-[700/1174] bg-surface-2 md:aspect-auto md:min-h-[32rem]">
              <Image
                src={activeCard.image}
                alt={`${activeCard.name}, kartu tarot`}
                fill
                priority
                sizes="(max-width: 768px) 88vw, 340px"
                className="object-cover"
              />
            </div>

            <div className="relative p-6 sm:p-8">
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Tutup detail kartu"
                className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center text-muted transition-colors hover:text-gold"
              >
                <LuX className="h-4 w-4" />
              </button>

              <p className="text-[0.66rem] uppercase tracking-[0.2em] text-gold">
                {activeCard.arcana === "major"
                  ? "Major Arcana"
                  : activeCard.suit}
              </p>
              <h2
                id="card-dialog-title"
                className="mt-3 max-w-[85%] font-display text-[clamp(1.8rem,4vw,2.8rem)] leading-[1.02] text-ink"
              >
                {activeCard.name}
              </h2>
              <p className="mt-2 font-display text-lg text-muted">
                {activeCard.nameId}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Chip>{activeCard.element}</Chip>
                <Chip>
                  {activeCard.arcana === "major" ? "Major" : "Minor"}
                </Chip>
              </div>

              <p className="mt-5 text-sm leading-7 text-muted">
                {activeCard.symbolism}
              </p>

              <div className="mt-7 space-y-7">
                {["upright", "reversed"].map((orientation) => (
                  <div key={orientation}>
                    <div className="flex items-center gap-3">
                      <h3 className="text-[0.68rem] uppercase tracking-[0.2em] text-ink">
                        {ORIENTATION_LABELS[orientation]}
                      </h3>
                      <span
                        className="h-px flex-1 bg-line"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {activeCard.keywords[orientation].map((keyword) => (
                        <span
                          key={keyword}
                          className="rounded-full bg-surface-2 px-2.5 py-1 text-[0.7rem] text-muted"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-7 text-muted">
                      {activeCard.meaning[orientation]}
                    </p>
                    <p className="advice-block mt-4 text-xs leading-6 text-ink">
                      {activeCard.advice[orientation]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}

export default ArchiveClient;
