import { useId } from "react";
import { cn } from "@/lib/cn";

export function CardBackArt({ className }) {
  const patternId = `astraea-card-dots-${useId().replace(/:/g, "")}`;
  return (
    <div className={cn("card-back-pattern", className)}>
      <svg
        viewBox="0 0 120 200"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <pattern
            id={patternId}
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx="2"
              cy="2"
              r="0.55"
              fill="currentColor"
              opacity="0.26"
            />
            <path
              d="M8 5.6 9.2 8 8 10.4 6.8 8Z"
              fill="currentColor"
              opacity="0.16"
            />
          </pattern>
        </defs>
        <rect
          width="120"
          height="200"
          fill={`url(#${patternId})`}
          opacity="0.72"
        />
        <rect
          x="5"
          y="5"
          width="110"
          height="190"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.58"
          strokeWidth="0.7"
        />
        <rect
          x="8.5"
          y="8.5"
          width="103"
          height="183"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="0.45"
        />
        <circle
          cx="60"
          cy="100"
          r="36"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.48"
          strokeWidth="0.65"
        />
        <circle
          cx="60"
          cy="100"
          r="29"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="0.4"
        />

        <path
          d="M60 58c1.4 15.7 13.3 27.6 29 29-15.7 1.4-27.6 13.3-29 29-1.4-15.7-13.3-27.6-29-29 15.7-1.4 27.6-13.3 29-29Z"
          fill="currentColor"
          fillOpacity="0.9"
        />
        <circle cx="60" cy="100" r="4.4" fill="var(--surface)" />
        <circle cx="60" cy="100" r="1.4" fill="currentColor" />

        <g
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.58"
        >
          <path
            className="goddess-crown"
            d="M49 40a10 10 0 1 0 22 0 13 13 0 1 1-22 0"
            fill="currentColor"
            fillOpacity="0.12"
            strokeOpacity="0.7"
            strokeWidth="0.55"
          />
          <circle
            cx="60"
            cy="49"
            r="5.2"
            strokeOpacity="0.75"
            strokeWidth="0.55"
          />
          <path
            d="M60 54.2v4M60 58 48 68M60 58l12 10M48 68l-8 20M72 68l8 20"
            strokeOpacity="0.52"
            strokeWidth="0.5"
          />
          <path
            d="M60 144v12M60 156l-13 26M60 156l13 26"
            strokeOpacity="0.42"
            strokeWidth="0.48"
          />
          <path
            d="M47 182 60 168 73 182"
            strokeOpacity="0.28"
            strokeWidth="0.4"
            strokeDasharray="2 5"
          />
        </g>

        <g fill="currentColor">
          <circle className="goddess-eye" cx="57.7" cy="48.6" r="0.9" />
          <circle className="goddess-eye" cx="62.3" cy="48.6" r="0.9" />
          <circle cx="60" cy="30" r="1" opacity="0.7" />
          <circle cx="60" cy="58" r="1.1" />
          <circle cx="48" cy="68" r="1" />
          <circle cx="72" cy="68" r="1" />
          <circle cx="40" cy="88" r="1" />
          <circle cx="80" cy="88" r="1" />
          <circle cx="60" cy="144" r="1" />
          <circle cx="47" cy="182" r="0.9" />
          <circle cx="73" cy="182" r="0.9" />
          <circle cx="60" cy="22" r="0.9" opacity="0.55" />
          <circle cx="60" cy="180" r="0.9" opacity="0.55" />
          <circle cx="24" cy="100" r="0.9" opacity="0.5" />
          <circle cx="96" cy="100" r="0.9" opacity="0.5" />
          <circle cx="30" cy="72" r="0.7" opacity="0.45" />
          <circle cx="90" cy="132" r="0.7" opacity="0.45" />
        </g>
        <path
          d="M60 14v8M60 182v4M22 100h6M92 100h6"
          stroke="currentColor"
          strokeOpacity="0.3"
          strokeWidth="0.45"
        />
      </svg>
    </div>
  );
}

export function CardBack({ className, bare = false }) {
  if (bare) {
    return <CardBackArt className={className} />;
  }

  return (
    <div className={cn("card-shell", className)}>
      <CardBackArt />
    </div>
  );
}

export default CardBack;
