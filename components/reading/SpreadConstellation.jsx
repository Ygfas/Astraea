"use client";

import { cn } from "@/lib/cn";

export function SpreadConstellation({ entries, activeIndex, onSelect }) {
  return (
    <ol
      className="flex items-start gap-1.5 overflow-x-auto pb-1"
      aria-label="Peta posisi bentangan"
    >
      {entries.map((entry, index) => {
        const active = index === activeIndex;
        return (
          <li key={entry.position.id} className="flex items-start gap-1.5">
            {index > 0 ? (
              <span
                aria-hidden="true"
                className="mt-3 h-px w-4 shrink-0 bg-line"
              />
            ) : null}
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-current={active ? "true" : undefined}
              className="group flex shrink-0 flex-col items-center gap-1.5"
            >
              <span className="sr-only">
                Baca {entry.card.name}. Posisi
              </span>
              <span
                className={cn(
                  "grid h-6 w-6 place-items-center rounded-full border text-[0.55rem] tabular-nums transition-[color,border-color,box-shadow,background-color] duration-300",
                  active
                    ? "border-gold bg-gold/10 text-gold shadow-[0_0_10px_var(--accent)]"
                    : "border-line text-muted group-hover:border-gold/60 group-hover:text-ink",
                )}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span
                className={cn(
                  "whitespace-nowrap text-[0.5rem] uppercase tracking-[0.12em] transition-colors duration-300",
                  active ? "text-gold" : "text-muted group-hover:text-ink",
                )}
              >
                {entry.position.label}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export default SpreadConstellation;
