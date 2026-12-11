import Link from "next/link";
import { cn } from "@/lib/cn";

const variants = {
  primary: "glass-primary",
  secondary: "glass text-ink",
  subtle: "bg-transparent text-ink hover:text-gold",
  ghost: "bg-transparent text-muted hover:text-ink",
};

const sizes = {
  md: "min-h-11 px-5 text-sm",
  sm: "min-h-9 px-3.5 text-xs",
  lg: "min-h-12 px-6 text-sm",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-[0.35rem] font-medium tracking-[0.01em] transition-[background-color,color,border-color,translate,transform,box-shadow] duration-200 active:translate-y-px active:scale-[0.99] disabled:pointer-events-none disabled:opacity-45";

export function Button({
  children,
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  children,
  className,
  variant = "primary",
  size = "md",
  ...props
}) {
  return (
    <Link
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </Link>
  );
}

export function IconButton({
  children,
  className,
  label,
  size = "md",
  ...props
}) {
  const dimensions = size === "sm" ? "h-9 w-9" : "h-10 w-10";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "glass-icon inline-flex items-center justify-center rounded-full text-muted transition-colors duration-200 hover:text-gold active:scale-[0.98]",
        dimensions,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Chip({ children, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[0.64rem] uppercase tracking-[0.16em] text-muted",
        className,
      )}
    >
      <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
      {children}
    </span>
  );
}
