import { StarMark } from "@/components/ui/StarMark";

export function PageHeader({
  eyebrow,
  title,
  description,
  meta = [],
  aside = null,
}) {
  return (
    <header className="grid gap-8 pb-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end lg:gap-12">
      <div>
        <p className="flex items-center gap-3 text-[0.66rem] uppercase tracking-[0.22em] text-gold">
          <StarMark className="h-3 w-3" />
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.6rem,5.6vw,4.7rem)] leading-[1.02] tracking-[-0.03em] text-ink">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
            {description}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col items-start gap-2 lg:items-end">
        {meta.map((item) => (
          <span
            key={item}
            className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.16em] text-muted"
          >
            <span className="h-1 w-1 rounded-full bg-line" aria-hidden="true" />
            {item}
          </span>
        ))}
        {aside}
      </div>
    </header>
  );
}

export default PageHeader;
