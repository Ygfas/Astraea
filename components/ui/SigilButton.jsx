import { cn } from "@/lib/cn";

export function SigilButton({
  children,
  icon,
  className,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cn("sigil-button", className)}
      {...props}
    >
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      <span>{children}</span>
    </button>
  );
}

export default SigilButton;
