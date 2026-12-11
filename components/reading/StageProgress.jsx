import { cn } from "@/lib/cn";

const steps = ["Kartu", "Buka", "Bacaan"];

function indexFor(stage) {
  if (stage === "shuffle" || stage === "fan") return 0;
  if (stage === "reveal") return 1;
  return 2;
}

export function StageProgress({ stage }) {
  const active = indexFor(stage);

  return (
    <ol
      aria-label="Tahap bacaan"
      className="flex items-center gap-2.5 text-[0.6rem] uppercase tracking-[0.16em]"
    >
      {steps.map((step, index) => {
        const current = index === active;
        const done = index < active;
        return (
          <li key={step} className="flex items-center gap-2.5">
            {index > 0 ? (
              <span
                aria-hidden="true"
                className={cn(
                  "h-px w-4",
                  done || current ? "bg-gold/60" : "bg-line",
                )}
              />
            ) : null}
            <span
              className="flex items-center gap-1.5"
              aria-current={current ? "step" : undefined}
            >
              <span
                className={cn(
                  "h-1 w-1 rounded-full transition-[background-color,box-shadow,scale] duration-300",
                  current
                    ? "scale-150 bg-gold shadow-[0_0_10px_var(--accent)]"
                    : done
                      ? "bg-gold/55"
                      : "bg-line",
                )}
              />
              <span
                className={cn(
                  "hidden transition-colors duration-300 sm:inline",
                  current ? "text-ink" : done ? "text-muted" : "text-muted",
                )}
              >
                {step}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default StageProgress;
