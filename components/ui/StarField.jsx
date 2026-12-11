import { mulberry32 } from "@/lib/random.mjs";

const random = mulberry32(20261207);

const stars = Array.from({ length: 138 }, (_, index) => ({
  id: index,
  x: random() * 1440,
  y: random() * 900,
  r: 0.35 + random() * 1.15,
  opacity: 0.14 + random() * 0.52,
  duration: 7 + random() * 9,
  delay: random() * 9,
}));

const constellations = [
  {
    points: "148,180 208,142 266,174 314,116 372,146",
    nodes: [
      [148, 180],
      [208, 142],
      [266, 174],
      [314, 116],
      [372, 146],
    ],
  },
  {
    points: "1112,252 1168,208 1234,238 1288,184",
    nodes: [
      [1112, 252],
      [1168, 208],
      [1234, 238],
      [1288, 184],
    ],
  },
  {
    points: "1002,702 1058,664 1114,692 1170,646 1224,674",
    nodes: [
      [1002, 702],
      [1058, 664],
      [1114, 692],
      [1170, 646],
      [1224, 674],
    ],
  },
];

export function StarField() {
  return (
    <div className="star-field" aria-hidden="true">
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <circle
          cx="720"
          cy="450"
          r="420"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.55"
          opacity="0.08"
        />
        <circle
          cx="720"
          cy="450"
          r="288"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.45"
          opacity="0.06"
        />
        {stars.map((star) => (
          <circle
            key={star.id}
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill="currentColor"
            className="star"
            style={{
              "--star-opacity": star.opacity,
              "--twinkle-duration": `${star.duration}s`,
              "--twinkle-delay": `${star.delay}s`,
            }}
          />
        ))}
        {constellations.map((constellation, index) => (
          <g key={index}>
            <polyline
              points={constellation.points}
              className="constellation-line"
            />
            {constellation.nodes.map(([x, y], nodeIndex) => (
              <circle
                key={nodeIndex}
                cx={x}
                cy={y}
                r="1.8"
                className="constellation-node"
              />
            ))}
          </g>
        ))}
      </svg>
      <span className="shooting-star" />
    </div>
  );
}

export default StarField;
