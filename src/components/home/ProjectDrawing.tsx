import type { ReactNode } from "react";

const W = 16;
const H = 8;

const point = (x: number, y: number, z = 0) =>
  `${(x - y) * W} ${(x + y) * H - z}`;

const line = (...points: [number, number, number?][]) =>
  `M${points.map((p) => point(...p)).join("L")}`;

interface BoxProps {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  z?: number;
  lit?: boolean;
}

function Box({ x, y, w, d, h, z = 0, lit }: BoxProps) {
  const top = z + h;
  const far = x + w;
  const near = y + d;

  return (
    <g className={`fill-face ${lit ? "text-fg" : ""}`}>
      <path
        d={`${line([x, y, top], [far, y, top], [far, near, top], [x, near, top])}Z`}
      />
      <path
        d={`${line([x, near, top], [far, near, top], [far, near, z], [x, near, z])}Z`}
      />
      <path
        d={`${line([far, y, top], [far, near, top], [far, near, z], [far, y, z])}Z`}
      />
    </g>
  );
}

function Wire({ d, seconds }: { d: string; seconds: number }) {
  return (
    <>
      <path d={d} opacity="0.7" />
      <path
        d={d}
        pathLength="100"
        strokeWidth="2"
        strokeDasharray="22 200"
        className="streak stroke-fg"
        style={{
          animationDuration: `${seconds}s`,
          ["--from" as string]: 22,
        }}
      />
    </>
  );
}

const Invoice = () => (
  <>
    <Box x={0} y={0} w={5} d={3.4} h={5} />
    {[
      [0.6, 2.4],
      [1.1, 1.6],
      [1.8, 4.4],
      [2.3, 4.4],
      [2.8, 3.2],
    ].map(([y, length]) => (
      <path key={y} d={line([0.5, y, 5], [length, y, 5])} />
    ))}
    <path className="scan stroke-fg" d={line([0.2, 0, 5], [0.2, 3.4, 5])} />
    {[0, 1, 2].map((i) => (
      <Box key={i} x={6} y={0.4} w={1.4} d={2} h={3} z={i * 12} lit={i === 2} />
    ))}
  </>
);

const RADIUS = 2.4;
const EVENTS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2;

  return {
    x: Math.cos(angle) * RADIUS - 0.3,
    y: Math.sin(angle) * RADIUS - 0.3,
    failed: i === 8,
  };
}).sort((a, b) => a.x + a.y - (b.x + b.y));

const ring = (radius: number) => {
  const rx = radius * W * Math.SQRT2;
  const ry = radius * H * Math.SQRT2;

  return `M${-rx} 0a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0`;
};

const Recorder = () => (
  <>
    <path d={ring(0.7)} />
    <Wire d={ring(1.45)} seconds={3.2} />
    {EVENTS.map(({ x, y, failed }) => (
      <Box
        key={`${x} ${y}`}
        x={x}
        y={y}
        w={0.6}
        d={0.6}
        h={failed ? 34 : 9}
        lit={failed}
      />
    ))}
  </>
);

const shade = (color: string) =>
  `color-mix(in srgb, ${color}, black var(--c-accent-shade))`;

const LEVELS = [40, 30, 20, 10, 10, 20, 30, 40];

const level = (h: number, i: number) => (
  <Box key={i} x={i} y={0} w={0.7} d={1.5} h={h} lit={i === 3 || i === 4} />
);

const OrderBook = () => (
  <>
    {LEVELS.slice(0, 4).map(level)}
    <Wire d={line([0, 2.4], [3.85, 2.4])} seconds={2.8} />
    <g style={{ color: shade("#e5832a") }}>
      {LEVELS.slice(4).map((h, i) => level(h, i + 4))}
      <Wire d={line([7.7, 2.4], [3.85, 2.4])} seconds={2.8} />
    </g>
  </>
);

const ACCENTS: Record<string, string> = {
  provenance: "#468a4a",
  kprobe: "#f29f0f",
  openbell: "#4c95f0",
  hatch: "#c4b5fd",
};

const Deploy = () => (
  <>
    <Box x={0} y={0.6} w={1.8} d={1.8} h={6} />
    <Box x={0.2} y={0.8} w={1.4} d={1.4} h={6} z={10} />
    <Wire d={line([1.8, 1.5], [4, 1.5])} seconds={2.4} />
    <Box x={4} y={-0.3} w={4} d={3.6} h={5} />
    {[
      [4.4, 0.1],
      [6.3, 0.1],
      [4.4, 1.8],
      [6.3, 1.8],
    ].map(([x, y], i) => (
      <Box
        key={i}
        x={x}
        y={y}
        w={1.3}
        d={1.1}
        h={i === 3 ? 24 : 14}
        z={5}
        lit={i === 3}
      />
    ))}
  </>
);

const DRAWINGS: Record<string, { viewBox: string; Drawing: () => ReactNode }> =
  {
    provenance: { viewBox: "-60 -36 186 118", Drawing: Invoice },
    kprobe: { viewBox: "-70 -60 140 104", Drawing: Recorder },
    hatch: { viewBox: "-52 -40 188 140", Drawing: Deploy },
    openbell: { viewBox: "-44 -44 172 132", Drawing: OrderBook },
  };

export default function ProjectDrawing({
  slug,
  className = "",
}: {
  slug: string;
  className?: string;
}) {
  const drawing = DRAWINGS[slug];
  if (!drawing) return null;

  return (
    <svg
      viewBox={drawing.viewBox}
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      className={className}
      style={{
        ["--accent" as string]: shade(ACCENTS[slug]),
      }}
    >
      <drawing.Drawing />
    </svg>
  );
}
