"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { LuSun, LuX } from "react-icons/lu";
import { cards } from "@/data/cards.mjs";
import { gsap } from "@/lib/gsap";

function dailyCardFor(date) {
  const seed = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return cards[Math.abs(hash) % cards.length];
}

export function DailyCardDialog({ open, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const [card, setCard] = useState(null);
  const [dateLabel, setDateLabel] = useState("");

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      const now = new Date();
      setCard(dailyCardFor(now));
      setDateLabel(
        now.toLocaleDateString("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "long",
        }),
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      closeRef.current?.focus();
      gsap.fromTo(
        dialog,
        { autoAlpha: 0, y: 16, scale: 0.975 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.4,
          ease: "power3.out",
        },
      );
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
      aria-labelledby="daily-title"
      data-lenis-prevent
      className="dialog-panel m-auto max-h-[88svh] w-[min(92vw,44rem)] overflow-y-auto rounded-[0.5rem] p-0"
    >
      {card ? (
        <div className="grid md:grid-cols-[minmax(0,0.42fr)_1fr]">
          <div className="relative aspect-[700/1174] bg-surface-2 md:aspect-auto md:min-h-[30rem]">
            <Image
              src={card.image}
              alt={`${card.name}, kartu tarot`}
              fill
              priority
              sizes="(max-width: 768px) 88vw, 300px"
              className="object-cover"
            />
          </div>
          <div className="relative p-6 sm:p-8">
            <button
              ref={closeRef}
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Tutup kartu hari ini"
              className="glass-icon absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:text-gold"
            >
              <LuX className="h-4 w-4" />
            </button>

            <p className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.2em] text-gold">
              <LuSun className="h-3.5 w-3.5" />
              Kartu hari ini
            </p>
            <p className="mt-2 text-[0.62rem] uppercase tracking-[0.16em] text-muted">
              {dateLabel}
            </p>

            <h2
              id="daily-title"
              className="mt-5 max-w-[85%] font-display text-[clamp(2rem,4vw,3rem)] leading-[1.02] text-ink"
            >
              {card.name}
            </h2>
            <p className="mt-1 font-display text-lg text-muted">
              {card.nameId}
            </p>

            <p className="mt-5 text-[0.72rem] uppercase tracking-[0.14em] text-muted">
              {card.keywords.upright.join(" · ")}
            </p>
            <p className="mt-4 text-sm leading-7 text-muted">
              {card.meaning.upright}
            </p>
            <p className="advice-block mt-5 text-xs leading-6 text-ink">
              {card.advice.upright}
            </p>
            <p className="mt-6 text-[0.6rem] uppercase tracking-[0.14em] text-muted">
              Kartu ini berganti besok.
            </p>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

export default DailyCardDialog;
