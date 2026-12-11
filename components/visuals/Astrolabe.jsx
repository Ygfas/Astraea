const round = (value) => Number(value.toFixed(3));

const ticks = Array.from({ length: 48 }, (_, index) => {
  const angle = (index / 48) * Math.PI * 2;
  const inner = index % 4 === 0 ? 346 : 356;
  const outer = 372;
  return {
    x1: round(400 + Math.cos(angle) * inner),
    y1: round(400 + Math.sin(angle) * inner),
    x2: round(400 + Math.cos(angle) * outer),
    y2: round(400 + Math.sin(angle) * outer),
    major: index % 4 === 0,
  };
});

export function Astrolabe({ className = "" }) {
  return (
    <svg
      viewBox="0 0 800 800"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      className={className}
    >
      <g opacity="0.28">
        <circle cx="400" cy="400" r="374" strokeWidth="1" />
        <circle
          cx="400"
          cy="400"
          r="336"
          strokeWidth="0.7"
          strokeDasharray="1.5 10"
        />
        <circle cx="400" cy="400" r="252" strokeWidth="0.6" opacity="0.5" />
        <circle cx="400" cy="400" r="168" strokeWidth="0.55" opacity="0.35" />
        <path d="M400 26v748M26 400h748" strokeWidth="0.5" opacity="0.35" />
        <path
          d="M151 151 649 649M649 151 151 649"
          strokeWidth="0.4"
          opacity="0.22"
        />
        {ticks.map((tick, index) => (
          <line
            key={index}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            strokeWidth={tick.major ? 1.1 : 0.6}
            opacity={tick.major ? 0.75 : 0.4}
          />
        ))}
        <circle cx="400" cy="400" r="5" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

export default Astrolabe;
