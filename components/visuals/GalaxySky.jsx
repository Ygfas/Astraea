import { mulberry32 } from "@/lib/random.mjs";

const random = mulberry32(20261211);

const GALAXY_STARS = Array.from({ length: 260 }, () => {
  const x = random() * 1000;
  const y = 400 - (x - 500) * 0.32 + (random() - 0.5) * 190;
  return {
    x: Number(x.toFixed(2)),
    y: Number(Math.max(16, Math.min(684, y)).toFixed(2)),
    r: Number((0.3 + random() * 1.2).toFixed(2)),
    opacity: Number((0.16 + random() * 0.76).toFixed(2)),
    duration: Number((7 + random() * 10).toFixed(1)),
    delay: Number((random() * 9).toFixed(1)),
    gold: random() > 0.86,
  };
});

const BRIGHT_STARS = Array.from({ length: 14 }, () => ({
  x: Number((random() * 1000).toFixed(2)),
  y: Number((220 + random() * 320).toFixed(2)),
  r: Number((2 + random() * 4).toFixed(2)),
  delay: Number((random() * 6).toFixed(1)),
}));

const CHART_NODES = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2 - Math.PI / 2;
  return {
    x: Number((500 + Math.cos(angle) * 420).toFixed(2)),
    y: Number((500 + Math.sin(angle) * 420).toFixed(2)),
    innerX: Number((500 + Math.cos(angle) * 372).toFixed(2)),
    innerY: Number((500 + Math.sin(angle) * 372).toFixed(2)),
    cardinal: index % 3 === 0,
  };
});

const CHART_PATH = [
  [120, 700],
  [190, 612],
  [268, 648],
  [330, 560],
  [410, 600],
  [500, 520],
  [590, 584],
  [676, 520],
  [742, 590],
  [806, 548],
]
  .map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y}`)
  .join(" ");

function sparkle(cx, cy, r) {
  return `M${cx} ${cy - r} C${cx + r * 0.16} ${cy - r * 0.16} ${cx + r * 0.16} ${
    cy - r * 0.16
  } ${cx + r} ${cy} C${cx + r * 0.16} ${cy + r * 0.16} ${cx + r * 0.16} ${
    cy + r * 0.16
  } ${cx} ${cy + r} C${cx - r * 0.16} ${cy + r * 0.16} ${cx - r * 0.16} ${
    cy + r * 0.16
  } ${cx - r} ${cy} C${cx - r * 0.16} ${cy - r * 0.16} ${cx - r * 0.16} ${
    cy - r * 0.16
  } ${cx} ${cy - r}Z`;
}

export function GalaxySky() {
  return (
    <div className="galaxy-sky" aria-hidden="true">
      <div className="galaxy-haze galaxy-haze-a" />
      <div className="galaxy-haze galaxy-haze-b" />
      <div className="galaxy-dust-lane galaxy-dust-lane-a" />
      <div className="galaxy-dust-lane galaxy-dust-lane-b" />

      <svg
        className="galaxy-stars"
        viewBox="0 0 1000 700"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g>
          {GALAXY_STARS.map((star, index) => (
            <circle
              key={`galaxy-star-${index}`}
              cx={star.x}
              cy={star.y}
              r={star.r}
              fill={star.gold ? "var(--accent)" : "var(--moon)"}
              className="galaxy-star"
              style={{
                "--star-opacity": star.opacity,
                animationDuration: `${star.duration}s`,
                animationDelay: `${star.delay}s`,
              }}
            />
          ))}
        </g>
        <g fill="var(--moon)">
          {BRIGHT_STARS.map((star, index) => (
            <path
              key={`bright-star-${index}`}
              d={sparkle(star.x, star.y, star.r)}
              className="galaxy-star-bright"
              style={{ animationDelay: `${star.delay}s` }}
              opacity="0.8"
            />
          ))}
        </g>
      </svg>

      <svg
        className="galaxy-chart"
        viewBox="0 0 1000 1000"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g className="galaxy-chart-ring">
          <circle
            cx="500"
            cy="500"
            r="460"
            stroke="var(--moon)"
            strokeOpacity="0.12"
            strokeWidth="0.8"
            strokeDasharray="2 12"
          />
          <circle
            cx="500"
            cy="500"
            r="420"
            stroke="var(--accent)"
            strokeOpacity="0.14"
            strokeWidth="0.6"
          />
          <circle
            cx="500"
            cy="500"
            r="330"
            stroke="var(--moon)"
            strokeOpacity="0.07"
            strokeWidth="0.5"
            strokeDasharray="1 9"
          />
          {CHART_NODES.map((node, index) => (
            <g key={`chart-node-${index}`}>
              <line
                x1={node.innerX}
                y1={node.innerY}
                x2={node.x}
                y2={node.y}
                stroke={node.cardinal ? "var(--accent)" : "var(--moon)"}
                strokeOpacity={node.cardinal ? 0.36 : 0.16}
                strokeWidth={node.cardinal ? 1 : 0.6}
              />
              <circle
                cx={node.x}
                cy={node.y}
                r={node.cardinal ? 3.2 : 1.8}
                fill={node.cardinal ? "var(--accent)" : "var(--moon)"}
                stroke="none"
                opacity={node.cardinal ? 0.7 : 0.36}
              />
            </g>
          ))}
        </g>

        <g className="galaxy-constellation">
          <path
            d={CHART_PATH}
            stroke="var(--moon)"
            strokeOpacity="0.22"
            strokeWidth="0.8"
            strokeDasharray="4 9"
          />
          {[
            [120, 700],
            [268, 648],
            [410, 600],
            [590, 584],
            [742, 590],
            [806, 548],
          ].map(([x, y], index) => (
            <circle
              key={`chart-const-${index}`}
              cx={x}
              cy={y}
              r={index % 2 === 0 ? 2.4 : 1.6}
              fill="var(--accent)"
              stroke="none"
              opacity="0.55"
            />
          ))}
        </g>
      </svg>

      <span className="galaxy-comet galaxy-comet-a" />
    </div>
  );
}

export default GalaxySky;
