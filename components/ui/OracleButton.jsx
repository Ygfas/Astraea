import { StarMark } from "./StarMark";
import { cn } from "@/lib/cn";

export function OracleButton({
  label,
  sub,
  className,
  type = "button",
  ...props
}) {
  return (
    <span className="oracle-wrap">
      <span className="oracle-orbit" aria-hidden="true" />
      <button
        type={type}
        className={cn("oracle-button group", className)}
        {...props}
      >
        <StarMark className="oracle-star h-3.5 w-3.5 text-gold" />
        <span className="oracle-label">{label}</span>
        {sub ? <span className="oracle-sub">{sub}</span> : null}
      </button>
    </span>
  );
}

export default OracleButton;
